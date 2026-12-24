"use client";
import { GuidedSearch } from "./GuidedSearch";
import { SearchTools } from "./SearchTools";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useContext, useEffect, useState, useMemo } from "react";
import {
  List,
  Map,
  MapPin,
  SlidersHorizontal,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useProperties } from "@/lib/use-properties";
import { formatPrice, filterProperties } from "@/lib/property-utils";
import { PropertyMap } from "./PropertyMap";
import { PropertyCard } from "./PropertyCard";
import { Photo } from "./Photo";
import { WhatsAppButton, EnquiryContext } from "./WhatsAppButton";
import { CustomSelect } from "./CustomSelect";

const labels: Record<string, string> = {
  keyword: "Search",
  purpose: "Purpose",
  location: "Location",
  type: "Property type",
  minPrice: "Min PKR",
  maxPrice: "Max PKR",
  bedrooms: "Beds",
  bathrooms: "Baths",
  amenity: "Amenity",
  lifestyle: "Lifestyle",
  availability: "Status",
  area: "Min area",
  featuredOnly: "Featured",
};
export function PropertiesClient({ map = false }: { map?: boolean }) {
  const search = useSearchParams();
  const { properties } = useProperties();
  const [extra, setExtra] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { setDraft } = useContext(EnquiryContext);
  const query = search.toString();
  const filters = useMemo(() => Object.fromEntries(search.entries()), [search]);
  const [selected, setSelected] = useState(filters.selected || "");
  useEffect(
    () => setSelected(filters.selected || ""),
    [query, filters.selected],
  );
  const rows = useMemo(() => {
    const found = filterProperties(properties, {
      ...filters,
      featuredOnly: filters.featuredOnly === "true",
    });
    if (filters.sort === "asc") found.sort((a, b) => a.price - b.price);
    if (filters.sort === "desc") found.sort((a, b) => b.price - a.price);
    return found;
  }, [filters, properties]);
  const showOffice = map && rows.some((p) => /\bKarachi\b/i.test(p.location));
  function update(key?: string, value?: string) {
    const next = new URLSearchParams(window.location.search);
    next.delete("selected");
    if (key) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (key && next.size ? "?" + next : ""),
    );
    setSelected("");
  }
  function select(key: string, options: string[], label = labels[key]) {
    const id = "filter-" + key;
    return (
      <div className="field-wrap">
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
        <CustomSelect
          id={id}
          value={filters[key] || ""}
          placeholder={filters[key] || "Any"}
          onChange={(v) => update(key, v)}
          variant="field"
          ariaLabel={label}
          options={[
            { value: "", label: "Any" },
            ...options.map((v) => ({
              value: v,
              label: v === "Sale" ? "Buy" : v,
            })),
          ]}
        />
      </div>
    );
  }
  function input(key: string, label = labels[key], placeholder = "Any") {
    return (
      <label>
        {label}
        <input
          type={key === "keyword" ? "search" : "number"}
          min={0}
          placeholder={placeholder}
          value={filters[key] || ""}
          onChange={(e) => update(key, e.target.value)}
        />
      </label>
    );
  }
  const active = Object.entries(filters).filter(
    ([key, v]) => labels[key] && v && v !== "false",
  );
  useEffect(() => {
    setDraft(
      [
        "Hello, I need help finding a property in Karachi, Islamabad or Lahore.",
        ...Object.entries(filters)
          .filter(([k, v]) => labels[k] && v)
          .map(([k, v]) => labels[k] + ": " + (v === "Sale" ? "Buy" : v)),
      ].join("\n"),
    );
  }, [filters, setDraft]);
  const target = new URLSearchParams(query);
  if (selected) target.set("selected", selected);
  else target.delete("selected");
  const href =
    (map ? "/properties" : "/map") + (target.size ? "?" + target : "");
  useEffect(() => {
    if (selected && map) {
      const element = document.getElementById("item-" + selected);
      if (element && window.innerWidth > 800)
        element.parentElement!.scrollTop = element.offsetTop;
    }
  }, [selected, map]);
  return (
    <section className={"wrap catalogue " + (map ? "map-page" : "list-page")}>
      <div className="row-title">
        <div>
          <p className="kicker">
            Karachi · Islamabad · Lahore · Demo listings
          </p>
          <h1>
            {map ? (
              <>
                Map <em>search</em>
              </>
            ) : (
              <>
                Our <em>properties</em>
              </>
            )}
          </h1>
        </div>
        <div className="pair">
          <GuidedSearch properties={properties} showAdvisor />
          <button
            className="mobile-filters action cream"
            aria-expanded={expanded}
            aria-controls="filters"
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal size={18} />
            {expanded ? "Hide filters" : "Filters"}
          </button>
          <Link className="action" href={href}>
            {map ? (
              <>
                <List size={19} />
                List view
              </>
            ) : (
              <>
                <Map size={19} />
                Map view
              </>
            )}
          </Link>
        </div>
      </div>
      <div className="city-tabs city-tabs-bar" role="group" aria-label="Filter by city">
        {["", "Karachi", "Islamabad", "Lahore"].map((cityName) => {
          const currentLoc = (filters.location || "").toLowerCase();
          const activeCity = !cityName
            ? !currentLoc
            : currentLoc === cityName.toLowerCase();
          const count = !cityName
            ? properties.length
            : properties.filter((p) =>
                p.location.toLowerCase().includes(cityName.toLowerCase()),
              ).length;
          return (
            <button
              key={cityName || "all"}
              type="button"
              aria-pressed={activeCity}
              onClick={() => update("location", cityName)}
            >
              {cityName || "All cities"}
              <small>{count}</small>
            </button>
          );
        })}
      </div>
      <div
        id="filters"
        className={"filters fields" + (expanded ? " expanded" : "")}
      >
        {input("keyword", "Search", "Area, feature or keyword")}
        {select("purpose", ["Sale", "Rent"])}
        {select(
          "location",
          Array.from(new Set(properties.map((p) => p.location))).sort(),
        )}
        {select(
          "type",
          Array.from(new Set(properties.map((p) => p.type))).sort(),
        )}
        {input("maxPrice", "Max budget (PKR)")}
        {select(
          "bedrooms",
          Array.from(new Set(properties.map((p) => p.bedrooms).filter(Boolean)))
            .sort((a, b) => a - b)
            .map(String),
          "Min bedrooms",
        )}
        <button
          className="text-link"
          aria-expanded={extra}
          onClick={() => setExtra(!extra)}
        >
          <SlidersHorizontal size={17} />
          More filters
        </button>
        {extra && (
          <>
            {input("minPrice", "Min budget (PKR)")}
            {input("bathrooms", "Min bathrooms")}
            {select(
              "amenity",
              Array.from(new Set(properties.flatMap((p) => p.features))).sort(),
            )}
            {select("availability", ["Available", "Sold Out"])}
            <label className="inline-item">
              <input
                type="checkbox"
                checked={filters.featuredOnly === "true"}
                onChange={(e) =>
                  update("featuredOnly", e.target.checked ? "true" : "")
                }
              />
              Featured only
            </label>
          </>
        )}
      </div>
      {active.length > 0 && (
        <div className="chips">
          {active.map(([k, v]) => (
            <button key={k} onClick={() => update(k)}>
              {labels[k]} · {v === "Sale" ? "Buy" : v}
              <X size={14} />
            </button>
          ))}
          <button onClick={() => update()}>Clear filters</button>
        </div>
      )}
      <div className="sort-bar">
        <strong aria-live="polite">
          {rows.length} of {properties.length} properties
        </strong>
        <SearchTools filters={filters} labels={labels} map={map} />
        <div className="sort-wrap">
          <label htmlFor="properties-sort">Sort by</label>
          <CustomSelect
            id="properties-sort"
            value={filters.sort || ""}
            onChange={(v) => update("sort", v)}
            variant="inline"
            ariaLabel="Sort by"
            options={[
              { value: "", label: "Default" },
              { value: "asc", label: "Price low to high" },
              { value: "desc", label: "Price high to low" },
            ]}
          />
        </div>
      </div>
      {!rows.length ? (
        <div className="empty">
          <h2>No matching properties</h2>
          <p>Try a different area or a wider budget.</p>
          <button className="action" onClick={() => update()}>
            Clear filters
          </button>
        </div>
      ) : map ? (
        <>
          <p className="muted mb-3">
            Approximate locations · Select a numbered marker or a listing.
            {showOffice && " BA marks our Karachi office."}
          </p>
          <div className="map-layout">
            <PropertyMap
              properties={rows}
              showOffice={showOffice}
              selected={selected}
              onSelect={setSelected}
            />
            <div className="map-list">
              {rows.map((p, i) => (
                <article
                  id={"item-" + p.id}
                  key={p.id}
                  className={p.id === selected ? "chosen" : ""}
                >
                  <button
                    aria-pressed={selected === p.id}
                    onClick={() => {
                      setSelected(p.id);
                      if (innerWidth <= 800)
                        document
                          .querySelector(".map-frame")
                          ?.scrollIntoView({ block: "center" });
                    }}
                  >
                    <Photo src={p.image} alt="" sizes="115px" />
                    <span>
                      <b>
                        {i + 1}. {p.title}
                      </b>
                      <br />
                      {formatPrice(p.price)} ·{" "}
                      {p.soldOut ? "Sold out" : p.purpose}
                      <br />
                      <span className="muted">{p.location}</span>
                    </span>
                    <MapPin size={17} />
                  </button>
                  <div className="card-end">
                    <Link className="text-link" href={"/properties/" + p.id}>
                      View details <ArrowUpRight size={16} />
                    </Link>
                    <WhatsAppButton
                      className="text-link"
                      label="Enquire"
                      property={p}
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="results">
          {rows.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
      <p className="muted mt-6">
        Sample photography. Confirm details and availability with the agency.
      </p>
    </section>
  );
}
