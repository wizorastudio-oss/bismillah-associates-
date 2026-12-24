"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowLeft, ArrowRight, Map } from "lucide-react";
import { useProperties } from "@/lib/use-properties";
import { PropertyCard } from "./PropertyCard";
import { PropertyMap } from "./PropertyMap";

export function Selection() {
  const { properties } = useProperties();
  const [category, choose] = useState("Featured");
  const [start, show] = useState(0);
  const available = properties.filter((p) => !p.soldOut);
  const groups: Record<string, typeof available> = {
    Featured: available.filter((p) => p.featured),
    "For sale": available.filter((p) => p.purpose === "Sale"),
    "For rent": available.filter((p) => p.purpose === "Rent"),
    Commercial: available.filter((p) => ["Shop", "Office"].includes(p.type)),
  };
  const categories = Object.keys(groups).filter((k) => groups[k].length);
  const active = groups[category].length ? category : categories[0];
  if (!active) return null;
  // Lead with one house, then show different property types where possible.
  const pool = groups[active];
  const lead =
    pool.find((p) => p.type === "House") ??
    pool.find((p) => p.type !== "Shop") ??
    pool[0];
  const seen = new Set([lead.type]);
  const ordered = [lead];
  for (const p of pool) {
    if (!seen.has(p.type) && p.type !== "Shop") {
      seen.add(p.type);
      ordered.push(p);
    }
  }
  ordered.push(...pool.filter((p) => !ordered.includes(p)));
  const count = ordered.length;
  const first = start % count;
  const picks = [...ordered.slice(first), ...ordered.slice(0, first)].slice(
    0,
    3,
  );
  return (
    <section className="wrap block-space collection">
      <div className="row-title">
        <div>
          <p className="kicker">Karachi · Islamabad · Lahore</p>
          <h2>
            Property <em>selection</em>
          </h2>
        </div>
        <Link className="text-link ruled" href="/properties">
          View all properties <ArrowRight size={19} />
        </Link>
      </div>
      <div className="curation">
        <div className="editions" role="group" aria-label="Browse collection">
          {categories.map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={active === k}
              onClick={() => {
                choose(k);
                show(0);
              }}
            >
              {k}
            </button>
          ))}
        </div>
        {count > 3 && (
          <div className="turn-page">
            <button
              className="circle"
              aria-label="Previous selection"
              onClick={() => show((first + count - 1) % count)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="circle"
              aria-label="Next selection"
              onClick={() => show((first + 1) % count)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
      <div className="sr-only" role="status">
        {count} {active} listings. Showing{" "}
        {picks.map((p) => p.title).join(", ")}
      </div>
      <div className={"selection count-" + picks.length}>
        {picks.map((p, i) => (
          <PropertyCard key={p.id} property={p} large={!i} />
        ))}
      </div>
      <p className="muted mt-5">
        Demo listings with sample photography. Please confirm prices and
        availability with our team.
      </p>
    </section>
  );
}

export function HomeMapSection() {
  const { properties } = useProperties();
  const [city, setCity] = useState("All");
  const cityNames = ["All", "Karachi", "Islamabad", "Lahore"];
  const cityProperties =
    city === "All"
      ? properties
      : properties.filter((p) =>
          p.location.toLowerCase().includes(city.toLowerCase()),
        );
  const places = Array.from(
    new Set(cityProperties.map((p) => p.location)),
  ).sort();
  return (
    <section className="areas">
      <div className="wrap block-space">
        <div>
          <p className="kicker">Karachi · Islamabad · Lahore</p>
          <h2>
            Explore <em>cities</em>
          </h2>
          <div className="city-tabs" role="group" aria-label="Filter by city">
            {cityNames.map((name) => {
              const count =
                name === "All"
                  ? properties.length
                  : properties.filter((p) =>
                      p.location.toLowerCase().includes(name.toLowerCase()),
                    ).length;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={city === name}
                  onClick={() => setCity(name)}
                >
                  {name === "All" ? "All cities" : name}
                  <small>{count}</small>
                </button>
              );
            })}
          </div>
          <div className="places">
            {places.map((place) => (
              <Link
                key={place}
                href={"/properties?location=" + encodeURIComponent(place)}
              >
                {city === "All" ? place : place.replace(", " + city, "")}{" "}
                <small>
                  ({cityProperties.filter((p) => p.location === place).length})
                </small>
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
          <Link
            className="action"
            href={
              city === "All"
                ? "/map"
                : "/map?location=" + encodeURIComponent(city)
            }
          >
            <Map size={18} />{" "}
            {city === "All" ? "Open Map Search" : "Explore " + city + " Map"}
          </Link>
        </div>
        <div>
          <PropertyMap
            properties={cityProperties}
            showOffice={city === "All" || city === "Karachi"}
          />
          <p className="muted mt-3">
            {cityProperties.length} demo listings across{" "}
            {city === "All" ? "Karachi, Islamabad & Lahore" : city} ·
            Approximate locations
            {city === "All" || city === "Karachi" ? " and head office" : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
