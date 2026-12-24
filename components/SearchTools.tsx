"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Bookmark,
  BookmarkCheck,
  BookMarked,
  ArrowUpRight,
  Trash2,
  Link2,
  Check,
} from "lucide-react";
import { ToolDialog } from "./ToolDialog";

export function CopyLink({ path }: { path: string }) {
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState("");
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(""), 2500);
    return () => clearTimeout(id);
  }, [copied]);
  async function copy() {
    const url = window.location.origin + path;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(path);
    } catch {
      setManual(url);
    }
  }
  return (
    <>
      <button type="button" className="text-link copy-link" onClick={copy}>
        {copied === path ? <Check size={17} /> : <Link2 size={17} />}
        <span aria-live="polite">
          {copied === path ? "Copied" : "Copy link"}
        </span>
      </button>
      {manual && (
        <ToolDialog title="Share link" onClose={() => setManual("")}>
          <div className="fields">
            <label>
              Select and copy this link
              <input
                readOnly
                value={manual}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.currentTarget.select()}
              />
            </label>
          </div>
        </ToolDialog>
      )}
    </>
  );
}

const key = "ba-saved-searches";
function saved(): string[] {
  const items = JSON.parse(localStorage.getItem(key) || "[]");
  return Array.isArray(items) ? items.filter((i) => typeof i === "string") : [];
}
export function SearchTools({
  filters,
  labels,
  map,
}: {
  filters: Record<string, string>;
  labels: Record<string, string>;
  map: boolean;
}) {
  const [list, setList] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    function sync() {
      try {
        setList(saved());
      } catch {
        setUnavailable(true);
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggle(query: string) {
    try {
      const current = saved();
      const next = current.includes(query)
        ? current.filter((q) => q !== query)
        : [query, ...current];
      localStorage.setItem(key, JSON.stringify(next));
      setList(next);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    }
  }
  const params = new URLSearchParams(
    Object.entries(filters).filter(
      ([k, v]) =>
        v &&
        v !== "false" &&
        (Object.prototype.hasOwnProperty.call(labels, k) || k === "sort"),
    ),
  );
  params.sort();
  const query = params.toString();
  const isSaved = list.includes(query);
  const path = map ? "/map" : "/properties";
  function summary(q: string) {
    return Array.from(new URLSearchParams(q).entries())
      .map(([k, v]) => {
        if (k === "sort")
          return v === "asc" ? "Price low to high" : "Price high to low";
        if (k === "featuredOnly") return "Featured only";
        if (k === "bedrooms" || k === "bathrooms")
          return v + "+ " + labels[k].toLowerCase();
        if (k === "minPrice" || k === "maxPrice")
          return labels[k] + " " + Number(v).toLocaleString("en-PK");
        if (k === "keyword") return "“" + v + "”";
        return v === "Sale" ? "Buy" : v;
      })
      .join(" · ");
  }
  const warning = unavailable && (
    <p role="status">
      Browser storage unavailable. Copy the link to keep this search.
    </p>
  );
  return (
    <div className="search-tools">
      {query && (
        <button
          type="button"
          className="text-link bookmark"
          aria-pressed={isSaved}
          onClick={() => toggle(query)}
        >
          {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          {isSaved ? "Search saved" : "Save search"}
        </button>
      )}
      <button
        type="button"
        className="text-link library"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <BookMarked size={17} />
        Saved searches{list.length > 0 ? " (" + list.length + ")" : ""}
      </button>
      <CopyLink path={path + (query ? "?" + query : "")} />
      {warning}
      {open && (
        <ToolDialog title="Bismillah Associates" onClose={() => setOpen(false)}>
          <h2>
            Saved <em>searches</em>
          </h2>
          {warning || (
            <p className="muted">
              Stored in this browser. Open a search to see current results.
            </p>
          )}
          {list.length ? (
            <ul className="saved-queries">
              {list.map((q) => (
                <li key={q}>
                  <Link href={path + "?" + q} onClick={() => setOpen(false)}>
                    {summary(q)} <ArrowUpRight size={18} />
                  </Link>
                  <button
                    type="button"
                    className="circle"
                    aria-label={"Remove search " + summary(q)}
                    onClick={() => toggle(q)}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5">
              Choose a filter, then select <strong>Save search</strong> to keep
              it here.
            </p>
          )}
        </ToolDialog>
      )}
    </div>
  );
}
