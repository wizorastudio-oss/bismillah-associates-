"use client";
import { GuidedSearch } from "./GuidedSearch";
import { PropertyOpening, type Direction } from "./PropertyOpening";
import { useState, useEffect, useContext, useId } from "react";
import {
  Building2,
  MapPin,
  Search,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { formatPrice, filterProperties } from "@/lib/property-utils";
import { EnquiryContext } from "./WhatsAppButton";
import { useProperties } from "@/lib/use-properties";
import { CustomSelect, type SelectOption } from "./CustomSelect";

function Choice({
  label,
  name,
  icon: Icon,
  value,
  change,
  options,
}: {
  label: string;
  name: string;
  icon: LucideIcon;
  value: string;
  change: (v: string) => void;
  options: SelectOption[];
}) {
  const id = useId();
  return (
    <div className="choice">
      <Icon size={21} className="choice-icon" aria-hidden="true" />
      <label className="choice-label" htmlFor={id}>
        {label}
      </label>
      <CustomSelect
        id={id}
        name={name}
        value={value}
        onChange={change}
        options={options}
        variant="choice"
        ariaLabel={label}
      />
    </div>
  );
}
export function HomeHeroShowcase({ direction }: { direction: Direction }) {
  const { properties } = useProperties();
  const [purpose, setPurpose] = useState("Sale"),
    [location, setLocation] = useState(""),
    [type, setType] = useState(""),
    [max, setMax] = useState("");
  const label = purpose === "Sale" ? "Buy" : "Rent";
  const { setDraft } = useContext(EnquiryContext);
  useEffect(
    () =>
      setDraft(
        [
          "Hello, I’m looking for a property in Karachi, Islamabad or Lahore.",
          "Purpose: " + label,
          location,
          type,
          max && "Budget up to " + formatPrice(+max),
        ]
          .filter(Boolean)
          .join("\n"),
      ),
    [setDraft, label, location, type, max],
  );
  const matches = filterProperties(properties, {
    purpose,
    location,
    type,
    maxPrice: max,
  }).length;
  const prices = Array.from(
    new Set(
      properties.filter((p) => p.purpose === purpose).map((p) => p.price),
    ),
  ).sort((a, b) => a - b);
  return (
    <>
      <PropertyOpening properties={properties} direction={direction} />
      <div className="search-desk">
        <form className="finder wrap" action="/properties">
          <fieldset>
            <legend className="sr-only">Purpose</legend>
            {["Sale", "Rent"].map((v) => (
              <label key={v}>
                <input
                  type="radio"
                  className="sr-only"
                  name="purpose"
                  value={v}
                  checked={purpose === v}
                  onChange={() => {
                    setPurpose(v);
                    setMax("");
                  }}
                />
                <span>{v === "Sale" ? "Buy" : v}</span>
              </label>
            ))}
          </fieldset>
          <Choice
            label="Location"
            name="location"
            icon={MapPin}
            value={location}
            change={setLocation}
            options={[
              { value: "", label: "All locations" },
              { value: "Karachi", label: "All Karachi" },
              { value: "Islamabad", label: "All Islamabad" },
              { value: "Lahore", label: "All Lahore" },
              ...Array.from(new Set(properties.map((p) => p.location)))
                .sort()
                .map((l) => ({
                  value: l,
                  label: l,
                })),
            ]}
          />
          <Choice
            label="Property Type"
            name="type"
            icon={Building2}
            value={type}
            change={setType}
            options={[
              { value: "", label: "All properties" },
              ...Array.from(new Set(properties.map((p) => p.type)))
                .sort()
                .map((t) => ({ value: t, label: t })),
            ]}
          />
          <Choice
            label="Budget"
            name="maxPrice"
            icon={Wallet}
            value={max}
            change={setMax}
            options={[
              { value: "", label: "Any budget" },
              ...prices.map((n) => ({
                value: String(n),
                label: "Up to " + formatPrice(n),
              })),
            ]}
          />
          <button className="action">
            <Search size={19} />
            <span aria-live="polite">Search ({matches})</span>
          </button>
        </form>
      </div>
      <GuidedSearch properties={properties} promo />
    </>
  );
}
