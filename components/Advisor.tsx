"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Compass,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/property-utils";
import type { Property } from "@/lib/types";
import { matchesBrief, type Brief } from "@/lib/match";
import { Photo } from "./Photo";
import { ToolDialog } from "./ToolDialog";
import { WhatsAppButton } from "./WhatsAppButton";

const examples = [
  [
    "Karachi · 3 bed",
    "Karachi mein 3 bed flat chahiye, budget 3 crore tak, parking bhi ho",
  ],
  ["Lahore · 2 crore", "Lahore mein 2 crore ke andar apartment lena hai"],
  [
    "Islamabad · rent",
    "Islamabad mein 2 lakh tak kiraye par 3 bedroom flat chahiye",
  ],
];
export const messages: Record<string, string> = {
  busy: "Abhi kaafi requests hain. Ek minute baad dobara try karein ya guided search use karein.",
  personal:
    "Phone number, email ya API key hata kar sirf property ki details likhein.",
  clarify:
    "Area, budget ya property type bata dein. Misal ke liye, Lahore mein 2 crore tak flat.",
  offline:
    "AI se raabta nahi ho saka. Dobara try karein ya guided search use karein.",
};

export function MatchList({
  items,
  close,
}: {
  items: Property[];
  close: () => void;
}) {
  return (
    <div className="match-list">
      {items.map((p) => (
        <Link key={p.id} href={"/properties/" + p.id} onClick={close}>
          <Photo alt="" src={p.image} sizes="96px" />
          <span>
            <b>{formatPrice(p.price)}</b>
            <strong>{p.title}</strong>
            <small>
              {p.location} · {p.bedrooms > 0 ? p.bedrooms + " bed · " : ""}
              {p.area} · {p.purpose}
            </small>
          </span>
          <ArrowUpRight size={18} />
        </Link>
      ))}
    </div>
  );
}

export function criteria(b: Brief) {
  const tags: { label: string; clear: Partial<Brief> }[] = [];
  function add(label: string, clear: Partial<Brief>) {
    tags.push({ label, clear });
  }
  if (b.purpose) add(b.purpose === "Sale" ? "Buy" : "Rent", { purpose: "" });
  if (b.city) add(b.city, { city: "" });
  if (b.locality) add(b.locality, { locality: "" });
  if (b.kind)
    add(b.kind === "Apartment" ? "Flat / Apartment" : b.kind, { kind: "" });
  if (b.minPrice) add("From " + formatPrice(b.minPrice), { minPrice: 0 });
  if (b.maxPrice) add("Up to " + formatPrice(b.maxPrice), { maxPrice: 0 });
  if (b.bedrooms) add(b.bedrooms + "+ beds", { bedrooms: 0 });
  if (b.bathrooms) add(b.bathrooms + "+ baths", { bathrooms: 0 });
  if (b.size) add(b.size + " " + b.unit, { size: 0, unit: "" });
  for (const f of b.features)
    add(f, { features: b.features.filter((k) => k !== f) });
  if (b.other) add(b.other, { other: "" });
  return tags;
}

type Props = { properties: Property[]; close: () => void; guided: () => void };
export function Advisor({ properties, close, guided }: Props) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [all, showAll] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const pending = useRef<AbortController | null>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (brief) {
      summary.current?.focus({ preventScroll: true });
      summary.current?.scrollIntoView({ block: "nearest" });
    }
  }, [brief]);
  function edit(value: string) {
    setQuery(value);
    setError("");
    setBrief(null);
    showAll(false);
  }
  async function ask() {
    if (busy || query.trim().length < 3) return;
    setBusy(true);
    setBrief(null);
    setError("");
    showAll(false);
    const controller = new AbortController();
    pending.current = controller;
    try {
      const response = await fetch("/api/property-advisor", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const data = await response.json();
      if (!response.ok || !data.brief)
        setError(messages[data.error] || messages.offline);
      else setBrief(data.brief);
    } catch {
      if (!controller.signal.aborted) setError(messages.offline);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const results = brief
    ? properties
        .filter((p) => matchesBrief(p, brief))
        .sort((a, b) => a.price - b.price)
    : [];
  const tags = brief ? criteria(brief) : [];
  return (
    <ToolDialog variant="advisor" title="AI Property Advisor" onClose={close}>
      <h2>
        Aap ko kaisi <em>property</em> chahiye?
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
      >
        <label htmlFor="advisor-input">Write in Roman Urdu or English</label>
        <div className="advisor-input">
          <textarea
            id="advisor-input"
            required
            ref={input}
            maxLength={400}
            rows={3}
            readOnly={busy}
            value={query}
            onChange={(e) => edit(e.target.value)}
            placeholder="Karachi mein 3 crore tak 3 bed flat chahiye…"
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void ask();
              }
            }}
          />
          <div>
            <small>{query.length} / 400</small>
            <button
              className="action"
              type="submit"
              disabled={busy || query.trim().length < 3}
            >
              {busy ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Searching…
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Find matches
                </>
              )}
            </button>
          </div>
        </div>
        {!brief && (
          <>
            <div className="example-queries">
              {examples.map(([label, value]) => (
                <button
                  key={label}
                  disabled={busy}
                  type="button"
                  onClick={() => {
                    edit(value);
                    input.current?.focus();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="muted privacy">
              Groq processes your search text. Leave out personal details.
            </p>
          </>
        )}
      </form>
      {error && (
        <p role="alert" className="advisor-error">
          {error}
        </p>
      )}
      {brief && (
        <section className="advisor-results">
          <div className="applied-needs">
            {tags.map(({ label, clear }, i) => (
              <button
                key={label + i}
                aria-label={"Remove " + label}
                onClick={() => {
                  setBrief({ ...brief, ...clear });
                  showAll(false);
                }}
              >
                {label} <X size={13} />
              </button>
            ))}
          </div>
          <h3 tabIndex={-1} ref={summary} role="status">
            {results.length
              ? results.length === 1
                ? "1 property mili"
                : results.length + " properties mili hain"
              : "Koi exact match nahi mila."}
          </h3>
          <p className="muted">
            {results.length
              ? "Available demo listings · Lowest price first"
              : "Budget ya area badlein, ya upar se koi filter hata dein."}
          </p>
          <MatchList
            items={all ? results : results.slice(0, 3)}
            close={close}
          />
          {results.length > 3 && !all && (
            <button className="text-link" onClick={() => showAll(true)}>
              See all {results.length} matches <ArrowRight size={15} />
            </button>
          )}
          {tags.length > 0 && (
            <WhatsAppButton
              className="text-link advisor-wa"
              label="Discuss on WhatsApp"
              message={
                "Hello, please help me find a property with these preferences.\n" +
                tags.map((t) => t.label).join(" · ")
              }
            />
          )}
        </section>
      )}
      <button type="button" className="text-link manual-match" onClick={guided}>
        <Compass size={17} />
        Use guided search
      </button>
    </ToolDialog>
  );
}
