"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { PropertyNote } from "./PropertyNote";
import Link from "next/link";
import { Heart, X, ArrowUpRight } from "lucide-react";
import { useProperties } from "@/lib/use-properties";
import { formatPrice } from "@/lib/property-utils";
import { agencyConfig } from "@/lib/agency-config";
import type { Property } from "@/lib/types";
import { Photo } from "./Photo";
import { WhatsAppButton } from "./WhatsAppButton";

const key = "ba-shortlist";
const Saved = createContext<{
  ids: string[];
  toggle: (id: string) => void;
  open: () => void;
}>({ ids: [], toggle: () => {}, open: () => {} });
function readSaved() {
  try {
    const items = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(items)
      ? items.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}
export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);
  const [origin, setOrigin] = useState("");
  const { properties } = useProperties();
  const viewer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    setOrigin(location.origin);
    const sync = () => setIds(readSaved());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const items = ids
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => !!p);
  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
    setIds(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  const draft = [
    "Hello " +
      agencyConfig.name +
      ", could you help me compare these properties?",
    ...items.map(
      (p) =>
        p.title + " · " + p.location + "\n" + origin + "/properties/" + p.id,
    ),
  ].join("\n\n");
  return (
    <Saved.Provider
      value={{
        ids: items.map((p) => p.id),
        toggle,
        open: () => viewer.current?.showModal(),
      }}
    >
      {children}
      <dialog
        className="shortlist"
        data-count={items.length}
        ref={viewer}
        aria-labelledby="shortlist-heading"
        onClick={(e) => {
          if (e.target === e.currentTarget) viewer.current?.close();
        }}
      >
        <section>
          <header>
            <h2 id="shortlist-heading">
              Your shortlist <em>({items.length})</em>
            </h2>
            <button
              aria-label="Close shortlist"
              onClick={() => viewer.current?.close()}
            >
              <X />
            </button>
          </header>
          {items.length ? (
            <>
              <p className="muted">
                {temporary
                  ? "Storage unavailable. Saved for this visit only."
                  : "Saved on this device."}{" "}
                {items.length > 1
                  ? "Compare sample listings side by side."
                  : "Save another property to compare."}
              </p>
              <section
                className="comparison"
                tabIndex={0}
                aria-label="Compare properties"
              >
                {items.map((p) => (
                  <article key={p.id}>
                    <figure>
                      <Photo
                        src={p.image}
                        alt={"Sample photo for " + p.title}
                        sizes="300px"
                      />
                      <SaveButton property={p} />
                    </figure>
                    <p className="price">{formatPrice(p.price)}</p>
                    <h3>
                      <Link
                        href={"/properties/" + p.id}
                        onClick={() => viewer.current?.close()}
                      >
                        {p.title} <ArrowUpRight size={17} />
                      </Link>
                    </h3>
                    <dl>
                      {[
                        ["Location", p.location],
                        ["Status", p.soldOut ? "Sold out" : "For " + p.purpose],
                        ["Type", p.type],
                        ["Area", p.area],
                        ...(p.bedrooms ? [["Bedrooms", p.bedrooms]] : []),
                        ...(p.bathrooms ? [["Bathrooms", p.bathrooms]] : []),
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <PropertyNote id={p.id} title={p.title} />
                  </article>
                ))}
              </section>
              <div className="shortlist-actions">
                <p className="notes-hint muted">
                  Notes stay in this browser until cleared. Only property
                  details go into the WhatsApp draft.
                </p>
                <WhatsAppButton label="Discuss on WhatsApp" message={draft} />
              </div>
            </>
          ) : (
            <section className="shortlist-empty">
              <Heart size={40} />
              <p>
                Tap the heart on a property to save it here and compare your
                favourites.
              </p>
              <Link
                className="action"
                href="/properties"
                onClick={() => viewer.current?.close()}
              >
                Explore properties <ArrowUpRight size={18} />
              </Link>
            </section>
          )}
        </section>
      </dialog>
    </Saved.Provider>
  );
}
export function ShortlistButton() {
  const { ids, open } = useContext(Saved);
  return (
    <button
      className="shortlist-toggle"
      aria-label={"Open shortlist, " + ids.length + " saved"}
      title="Your shortlist"
      onClick={open}
    >
      <Heart size={22} />
      {ids.length > 0 && <span>{ids.length}</span>}
    </button>
  );
}
export function SaveButton({
  property: p,
  withText = false,
}: {
  property: Property;
  withText?: boolean;
}) {
  const { ids, toggle } = useContext(Saved);
  const saved = ids.includes(p.id);
  return (
    <button
      aria-label={
        (saved ? "Remove from shortlist · " : "Save to shortlist · ") + p.title
      }
      aria-pressed={saved}
      className={withText ? "inline-item save-text" : "save"}
      onClick={() => toggle(p.id)}
    >
      <Heart size={19} fill={saved ? "currentColor" : "none"} />
      {withText && (saved ? "Saved" : "Save")}
    </button>
  );
}
