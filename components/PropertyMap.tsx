"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useRef } from "react";
import type { MapProps } from "./LeafletPropertyMap";

const MapView = dynamic(
  () => import("./LeafletPropertyMap").then((m) => m.LeafletPropertyMap),
  {
    ssr: false,
    loading: ({ error }) => (
      <p>
        {error
          ? "Map unavailable. Please use the property list or address."
          : "Loading map…"}
      </p>
    ),
  },
);
export function PropertyMap(props: MapProps) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px" },
    );
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="map-frame" ref={container}>
      {visible && <MapView {...props} />}
    </div>
  );
}
