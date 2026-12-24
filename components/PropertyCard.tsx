"use client";
import { useState } from "react";
import { SaveButton } from "./Shortlist";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Bath,
  BedDouble,
  MapPin,
  Scan,
} from "lucide-react";
import { Photo } from "./Photo";
import { WhatsAppButton } from "./WhatsAppButton";
import { formatPrice } from "@/lib/property-utils";
import type { Property } from "@/lib/types";
type Props = { property: Property };
export function Facts({ property: p }: Props) {
  return (
    <div className="facts">
      {p.bedrooms > 0 && !["Shop", "Plot", "Office"].includes(p.type) && (
        <span>
          <BedDouble size={18} />
          {p.bedrooms} bed{p.bedrooms !== 1 ? "s" : ""}
        </span>
      )}
      {p.bathrooms > 0 && (
        <span>
          <Bath size={17} />
          {p.bathrooms} bath{p.bathrooms !== 1 ? "s" : ""}
        </span>
      )}
      <span>
        <Scan size={17} />
        {p.area}
      </span>
    </div>
  );
}
export function PropertyCard({
  property: p,
  large,
}: Props & { large?: boolean }) {
  const url = "/properties/" + p.id;
  const photos = Array.from(
    new Set([p.image, ...(p.gallery || [])].filter(Boolean)),
  );
  const [index, setIndex] = useState(0);
  const active = index % photos.length || 0;
  return (
    <article className="listing">
      <div className="cover">
        <Link href={url} className="cover-link" aria-label={"View " + p.title}>
          <Photo
            src={photos[active]}
            alt={"Sample photo " + (active + 1) + " for " + p.title}
            sizes={large ? "(max-width: 900px) 100vw, 55vw" : undefined}
          />
          <span className="purpose">
            For {p.purpose}
            {p.soldOut ? " · Sold out" : ""}
          </span>
        </Link>
        <p className="price">{formatPrice(p.price)}</p>
        <SaveButton property={p} />
        {photos.length > 1 && (
          <div className="browse-photos">
            <button
              aria-label={"Previous photo of " + p.title}
              onClick={() =>
                setIndex((active + photos.length - 1) % photos.length)
              }
            >
              <ChevronLeft size={17} />
            </button>
            <span aria-live="polite">
              {active + 1} / {photos.length}
            </span>
            <button
              aria-label={"Next photo of " + p.title}
              onClick={() => setIndex((active + 1) % photos.length)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
      <div className="listing-body">
        <h3>
          <Link href={url}>{p.title}</Link>
        </h3>
        <p className="inline-item muted">
          <MapPin size={16} />
          {p.location}
        </p>
        <Facts property={p} />
        <div className="card-end">
          <Link className="text-link" href={url}>
            View details <ArrowUpRight size={17} />
          </Link>
          <WhatsAppButton property={p} label="Enquire" className="text-link" />
        </div>
      </div>
    </article>
  );
}
