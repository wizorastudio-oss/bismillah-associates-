"use client";
import Link from "next/link";
import { useMemo, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { agencyConfig as agency, directions } from "@/lib/agency-config";
import { formatPrice } from "@/lib/property-utils";
import type { Property } from "@/lib/types";
import { Photo } from "./Photo";

export type MapProps = {
  preview?: boolean;
  className?: string;
  zoom?: number;
  properties: Property[];
  showOffice?: boolean;
  selected?: string;
  onSelect?: (id: string) => void;
};
const office: [number, number] = [
  agency.officeCoordinates.latitude,
  agency.officeCoordinates.longitude,
];
const position = (p: Property): [number, number] => [p.latitude, p.longitude];
// Separate nearby labels in screen pixels. Marker positions stay at their supplied coordinates.
function labelOffsets(map: L.Map, points: [number, number][], level: number) {
  const anchors = points.map((point) => map.project(point, level));
  const labels = anchors.map((point) => point.clone());
  for (let pass = 0; pass < 32; pass++) {
    let moved = false;
    labels.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const b = labels[j],
          distance = a.distanceTo(b);
        if (distance >= 39) continue;
        const unit = distance
          ? a.subtract(b).divideBy(distance)
          : L.point(1, 0);
        const shift = unit.multiplyBy((40 - distance) / 2);
        labels[j] = b.subtract(shift);
        a = labels[i] = a.add(shift);
        moved = true;
      }
    });
    if (!moved) break;
  }
  return labels.map((label, i) => label.subtract(anchors[i]).round());
}
function icon(label: string, active: boolean, offset: L.Point) {
  const length = Math.hypot(offset.x, offset.y);
  const stem =
    length > 16
      ? '<span aria-hidden="true" class="pin-stem" style="width:' +
        length +
        "px;transform:rotate(" +
        Math.atan2(-offset.y, -offset.x) +
        'rad)"></span>'
      : "";
  return L.divIcon({
    html: stem + '<span class="pin-label">' + label + "</span>",
    className: "pin" + (active ? " pin-selected" : ""),
    iconSize: [32, 32],
    iconAnchor: [16 - offset.x, 16 - offset.y],
    popupAnchor: [offset.x, offset.y - 16],
  });
}
function Pins({
  properties,
  showOffice,
  selected,
  onSelect,
  zoom,
  preview,
}: MapProps) {
  const map = useMap(),
    refs = useRef(new Map<string, L.Marker>());
  const [level, setLevel] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setLevel(map.getZoom()) });
  const points = useMemo(() => {
    const list = properties.map(position);
    if (showOffice) list.push(office);
    return list;
  }, [properties, showOffice]);
  const offsets = useMemo(
    () => labelOffsets(map, points, level),
    [map, points, level],
  );
  useEffect(() => {
    function fit() {
      map.invalidateSize();
      if (!points.length) return;
      // Fit the displaced labels too, with room below for attribution.
      const available = map.getSize().subtract([52, 72]);
      let z = Math.min(zoom || 15, map.getBoundsZoom(L.latLngBounds(points)));
      while (z >= 0) {
        const shifts = labelOffsets(map, points, z);
        const bounds = L.bounds(
          points.map((point, i) => map.project(point, z).add(shifts[i])),
        );
        if (z === 0 || available.contains(bounds.getSize())) {
          const center = map.unproject(bounds.getCenter().add([0, 10]), z);
          map.setView(center, z, { animate: false });
          break;
        }
        z--;
      }
    }
    fit();
    setLevel(map.getZoom());
    let initial = true;
    const observer = new ResizeObserver(() => {
      if (!initial) fit();
      initial = false;
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [points, map, zoom]);
  useEffect(() => {
    const marker = selected && refs.current.get(selected);
    if (marker && !marker.isPopupOpen()) {
      map.setView(marker.getLatLng(), Math.max(13, map.getZoom()), {
        animate: false,
      });
      marker.openPopup();
    }
  }, [selected, map, properties]);
  return (
    <>
      {properties.map((p, i) => (
        <Marker
          key={p.id}
          zIndexOffset={selected === p.id ? 500 : 0}
          title={p.title}
          position={position(p)}
          icon={icon(String(i + 1), selected === p.id, offsets[i])}
          ref={(m) => {
            if (m) {
              refs.current.set(p.id, m);
              m.getElement()?.setAttribute("aria-label", p.title);
            } else refs.current.delete(p.id);
          }}
          eventHandlers={{
            popupopen: () => onSelect?.(p.id),
            popupclose: () => {
              if (selected === p.id) onSelect?.("");
            },
          }}
        >
          <Popup minWidth={185} maxWidth={220}>
            {preview ? (
              <strong>{p.title}</strong>
            ) : (
              <Link className="popup-link" href={"/properties/" + p.id}>
                <Photo src={p.image} alt="" sizes="220px" />
                <b>
                  {formatPrice(p.price)} · {p.soldOut ? "Sold out" : p.purpose}
                </b>
                {p.title}
                <span>View details →</span>
              </Link>
            )}
          </Popup>
        </Marker>
      ))}
      {showOffice && (
        <Marker
          title={agency.name + " office"}
          position={office}
          icon={icon("BA", true, offsets[properties.length])}
          eventHandlers={{ popupopen: () => onSelect?.("") }}
        >
          <Popup>
            <b>{agency.name}</b>
            <p>{agency.address}</p>
            <a href={directions}>Get directions</a>
          </Popup>
        </Marker>
      )}
    </>
  );
}
export function LeafletPropertyMap(props: MapProps) {
  const [tiles, setTiles] = useState<"loading" | "ready" | "failed">("loading");
  return (
    <>
      <MapContainer
        className={props.className}
        center={office}
        zoom={props.zoom || 11}
        scrollWheelZoom={false}
        zoomAnimation={false}
        fadeAnimation={false}
        markerZoomAnimation={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            loading: () => setTiles("loading"),
            tileload: () => setTiles("ready"),
            tileerror: () => setTiles("failed"),
          }}
        />
        <Pins {...props} />
      </MapContainer>
      {tiles !== "ready" && (
        <p className="map-error pointer-events-none" role="status">
          {tiles === "loading"
            ? "Loading map…"
            : "Some map tiles unavailable. Use the list or address."}
        </p>
      )}
    </>
  );
}
