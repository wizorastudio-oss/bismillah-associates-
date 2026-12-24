"use client";
import { useState, useRef, useEffect, useMemo } from "react";
import { PropertyTools, VisitButton, PrintSheet } from "./PropertyTools";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Expand,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import { agencyConfig as agency, telephone } from "@/lib/agency-config";
import { useProperties } from "@/lib/use-properties";
import { formatPrice } from "@/lib/property-utils";
import type { Property } from "@/lib/types";
import { Photo } from "./Photo";
import { Facts, PropertyCard } from "./PropertyCard";
import { EnquiryForm } from "./ContactClient";
import { WhatsAppButton } from "./WhatsAppButton";
import { PropertyMap } from "./PropertyMap";

function Gallery({ property: p }: { property: Property }) {
  const images = Array.from(
    new Set([p.image, ...(p.gallery || [])].filter(Boolean)),
  );
  const main = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0),
    viewer = useRef<HTMLDialogElement>(null);
  const change = (n: number) =>
    setIndex((i) => (i + images.length + n) % images.length);
  const alt = "Sample photo " + (index + 1) + " for " + p.title;
  return (
    <section aria-label="Property photos">
      <div className={images.length === 3 ? "photo-spread" : ""}>
        <button
          ref={main}
          className="main-photo"
          onClick={() => viewer.current?.showModal()}
          aria-label="View full image"
        >
          <Photo
            priority
            src={images[index]}
            alt={alt}
            sizes="(max-width: 900px) 100vw, 62vw"
          />
          <span>
            <Expand size={17} /> {index + 1} / {images.length}
          </span>
        </button>
        <div className="thumbs">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => {
                setIndex(i);
                if (
                  images.length === 3 &&
                  window.matchMedia("(min-width: 800px)").matches
                )
                  main.current?.focus({ preventScroll: true });
              }}
              aria-label={"Show photo " + (i + 1)}
              aria-pressed={index === i}
            >
              <Photo src={src} alt="" sizes="(min-width:800px) 33vw, 125px" />
            </button>
          ))}
        </div>
      </div>
      <p className="muted">
        Sample photos for illustration. Ask the agency for current photos.
      </p>
      <dialog
        className="image-viewer"
        ref={viewer}
        aria-label="Full image viewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") change(1);
          if (e.key === "ArrowLeft") change(-1);
        }}
      >
        <Photo src={images[index]} alt={alt} sizes="100vw" priority />
        <div>
          <button aria-label="Previous photo" onClick={() => change(-1)}>
            <ArrowLeft />
          </button>
          <span aria-live="polite">
            {index + 1} / {images.length}
          </span>
          <button aria-label="Next photo" onClick={() => change(1)}>
            <ArrowRight />
          </button>
          <button
            aria-label="Close viewer"
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
        </div>
      </dialog>
    </section>
  );
}
export function PropertyDetailClient({ id }: { id: string }) {
  const { properties } = useProperties();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const p = properties.find((x) => x.id === id);
  const markers = useMemo(() => (p ? [p] : []), [p]);
  if (!p)
    return (
      <section className="wrap block-space">
        {mounted ? (
          <>
            <h1>Listing unavailable</h1>
            <Link className="text-link" href="/properties">
              Browse properties
            </Link>
          </>
        ) : (
          "Loading property…"
        )}
      </section>
    );
  const relevance = (item: Property) =>
    Number(item.type === p.type) * 2 + Number(item.purpose === p.purpose);
  const related = properties
    .filter((x) => x.id !== id && relevance(x) > 0)
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 3);
  return (
    <div className="wrap detail">
      <div className="detail-top">
        <Link className="text-link" href="/properties">
          <ArrowLeft size={18} />
          All properties
        </Link>
        <PropertyTools property={p} />
      </div>
      <header className="listing-title">
        <div>
          <p className="kicker">
            Demo listing · {p.type} for {p.purpose} ·{" "}
            {p.soldOut ? "Sold out" : "Available"}
          </p>
          <h1>{p.title}</h1>
          <p className="inline-item">
            <MapPin size={18} />
            {p.location}
          </p>
        </div>
        <div className="specs">
          <p className="price">{formatPrice(p.price)}</p>
          <Facts property={p} />
          <VisitButton property={p} />
        </div>
      </header>
      <PrintSheet property={p} />
      <Gallery property={p} key={p.id} />
      <div className="mobile-actions">
        <a href={telephone} className="action cream">
          <Phone size={17} />
          Call
        </a>
        <WhatsAppButton property={p} />
      </div>
      <div className="detail-grid">
        <div>
          <h2>About the property</h2>
          <p className="whitespace-pre-line">{p.description}</p>
          {p.features.length > 0 && (
            <>
              <h2>Features</h2>
              <ul>
                {p.features.map((f) => (
                  <li className="inline-item" key={f}>
                    <Check size={18} />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
          <h2>Approximate location</h2>
          <PropertyMap properties={markers} />
          <Link className="text-link" href={"/map?selected=" + id}>
            View on Map Search <ArrowRight size={18} />
          </Link>
        </div>
        <aside className="panel">
          <p className="kicker">Bismillah Associates</p>
          <h2>Enquire about this property</h2>
          <a className="text-link" href={telephone}>
            <Phone size={17} />
            {agency.whatsappDisplay}
          </a>
          <WhatsAppButton
            property={p}
            label="Ask on WhatsApp"
            className="text-link"
          />
          <EnquiryForm property={p} />
        </aside>
      </div>
      {related.length > 0 && (
        <section className="block-space">
          <h2 className="mb-8">Related properties</h2>
          <div className="results">
            {related.map((x) => (
              <PropertyCard property={x} key={x.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
