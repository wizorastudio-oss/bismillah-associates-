"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowLeft, ArrowRight, MapPinned } from "lucide-react";
import { formatPrice } from "@/lib/property-utils";
import type { Property } from "@/lib/types";
import { GuidedSearch } from "./GuidedSearch";
import { Photo } from "./Photo";
import { Facts } from "./PropertyCard";
import { SaveButton } from "./Shortlist";

export type Direction = "coast" | "editorial" | "spotlight";
type Props = { properties: Property[] };

function CoastalPoster({ properties }: Props) {
  return (
    <section className="poster">
      <div className="poster-scene">
        <picture>
          <source media="(max-width:650px)" srcSet="/shore-mobile.webp" />
          <img
            src="/shore.webp"
            srcSet="/shore-small.webp 1100w, /shore.webp 1817w"
            sizes="100vw"
            width={1817}
            height={866}
            alt=""
            fetchPriority="high"
          />
        </picture>
        <h1>
          <span>Find your next</span> <strong>Address</strong>
        </h1>
      </div>
      <div className="poster-links wrap">
        <div>
          <p>Homes, commercial spaces &amp; plots for sale or rent</p>
          <Link className="poster-link" href="/properties">
            Explore properties <ArrowUpRight size={27} />
          </Link>
        </div>
        <GuidedSearch hero autoOpen properties={properties} />
      </div>
      <small>Architectural illustration</small>
    </section>
  );
}

function EditorialOpening({ properties }: Props) {
  return (
    <section className="spread wrap">
      <div className="spread-copy">
        <p className="kicker">Property consultants</p>
        <h1>
          Spaces for <br />
          <em>better living.</em>
        </h1>
        <p>
          Explore homes, commercial spaces and plots for sale or rent wherever
          life takes you.
        </p>
        <div className="pair">
          <Link className="action" href="/properties">
            Browse properties <ArrowUpRight size={18} />
          </Link>
          <GuidedSearch autoOpen properties={properties} />
        </div>
      </div>
      <figure>
        <img
          src="/coast.webp"
          srcSet="/coast-small.webp 1100w, /coast.webp 1852w"
          sizes="(max-width: 750px) 100vw, 64vw"
          width={1852}
          height={849}
          alt=""
          fetchPriority="high"
        />
        <figcaption>Architectural illustration</figcaption>
      </figure>
    </section>
  );
}

function Spotlight({ properties }: Props) {
  const [index, select] = useState(0);
  const available = properties.filter((p) => p.featured && !p.soldOut);
  const first = available.find((p) => p.type === "House");
  const list = first
    ? [first, ...available.filter((p) => p !== first)]
    : available;
  if (!list.length) return <CoastalPoster properties={properties} />;
  const i = index % list.length;
  const current = list[i];
  const url = "/properties/" + current.id;
  return (
    <section className="spotlight" aria-label="Featured properties">
      <figure>
        <Link href={url} aria-label={"See " + current.title}>
          <Photo
            key={current.id}
            priority
            src={current.image}
            alt={"Sample photo for " + current.title}
            sizes="(max-width: 750px) 100vw, 62vw"
          />
        </Link>
        <SaveButton property={current} />
        <figcaption>Demo listing · Sample photo</figcaption>
      </figure>
      <div className="spotlight-info">
        <div className="spotlight-head">
          <p className="kicker">Featured collection</p>
          <Link className="text-link" href="/map">
            <MapPinned size={18} /> Map
          </Link>
        </div>
        <div className="spotlight-story" aria-live="polite" aria-atomic="true">
          <p>
            {current.type} for {current.purpose}
          </p>
          <h1>{current.location}</h1>
          <p>{current.title}</p>
          <Facts property={current} />
          <div className="spotlight-price">{formatPrice(current.price)}</div>
          <div className="pair">
            <Link className="action cream" href={url}>
              View property <ArrowUpRight size={18} />
            </Link>
            <GuidedSearch autoOpen properties={properties} />
          </div>
        </div>
        {list.length > 1 && (
          <div className="spotlight-paging">
            <button
              className="circle"
              aria-label="Previous property"
              onClick={() => select((i + list.length - 1) % list.length)}
            >
              <ArrowLeft size={20} />
            </button>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <div>
              <span style={{ width: ((i + 1) * 100) / list.length + "%" }} />
            </div>
            <span>{String(list.length).padStart(2, "0")}</span>
            <button
              className="circle"
              aria-label="Next property"
              onClick={() => select((i + 1) % list.length)}
            >
              <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export function PropertyOpening({
  properties,
  direction,
}: Props & { direction: Direction }) {
  if (direction === "spotlight") return <Spotlight properties={properties} />;
  if (direction === "editorial")
    return <EditorialOpening properties={properties} />;
  return <CoastalPoster properties={properties} />;
}
