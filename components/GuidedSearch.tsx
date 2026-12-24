"use client";
import { useEffect, useState, useRef, useId } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  Home,
  House,
  KeyRound,
  Landmark,
  Layers,
  Store,
  Sparkles,
} from "lucide-react";
import { filterProperties, formatPrice } from "@/lib/property-utils";
import { agencyConfig } from "@/lib/agency-config";
import type { Property } from "@/lib/types";
import { WhatsAppButton } from "./WhatsAppButton";
import { ToolDialog } from "./ToolDialog";
import { Advisor, MatchList } from "./Advisor";
import { fitsPreference, lifestyles } from "@/lib/match";
import { CustomSelect } from "./CustomSelect";

const CITIES = ["Karachi", "Islamabad", "Lahore"];
let hasAutoOpened = false;

function typeIcon(typeName: string) {
  const key = typeName.toLowerCase();
  if (key.includes("house") || key.includes("villa")) return Home;
  if (key.includes("apartment") || key.includes("flat")) return Building2;
  if (
    key.includes("commercial") ||
    key.includes("office") ||
    key.includes("shop")
  )
    return Store;
  if (key.includes("plot") || key.includes("land")) return Landmark;
  return Layers;
}

type Props = { properties: Property[] };
export function GuidedSearch({
  properties,
  hero = false,
  autoOpen = false,
  promo = false,
  showAdvisor = false,
}: Props & {
  hero?: boolean;
  autoOpen?: boolean;
  promo?: boolean;
  showAdvisor?: boolean;
}) {
  const [open, setOpen] = useState<"guide" | "advisor" | null>(null);
  function launch(mode: "guide" | "advisor") {
    hasAutoOpened = true;
    setOpen(mode);
  }
  useEffect(() => {
    if (promo) {
      const openRequestedTool = () => {
        const hash = window.location.hash;
        if (hash === "#advisor") launch("advisor");
        if (hash === "#guided-search") launch("guide");
        if (hash === "#dream-home") hasAutoOpened = true;
      };
      openRequestedTool();
      window.addEventListener("hashchange", openRequestedTool);
      return () => window.removeEventListener("hashchange", openRequestedTool);
    }
    if (!autoOpen || hasAutoOpened) return;
    const timer = window.setTimeout(() => {
      if (
        hasAutoOpened ||
        document.querySelector("dialog[open], .chat-launch[data-used]") ||
        document.activeElement !== document.body
      )
        return;
      launch("guide");
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [autoOpen, promo]);

  const aiButton = (
    <button
      type="button"
      className={promo ? "action cream ai-trigger" : "text-link ai-trigger"}
      aria-haspopup="dialog"
      onClick={() => launch("advisor")}
    >
      <Sparkles size={18} />
      AI Property Advisor
    </button>
  );
  return (
    <>
      {promo ? (
        <section className="match-desk" id="dream-home">
          <div className="wrap">
            <div>
              <p className="kicker">Personalised search</p>
              <h2>
                Find your dream home <br />
                in <em>30 seconds.</em>
              </h2>
            </div>
            <div className="desk-options">
              <p>
                Pick your budget, area and lifestyle, or describe what you need
                in Roman Urdu.
              </p>
              <div className="pair">
                <button
                  type="button"
                  className="action ghost start-guide"
                  aria-haspopup="dialog"
                  onClick={() => launch("guide")}
                >
                  Start guided search <ArrowRight size={17} />
                </button>
                {aiButton}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <button
            type="button"
            className={hero ? "hero-guide" : "guide-trigger text-link"}
            aria-haspopup="dialog"
            onClick={() => launch("guide")}
          >
            <span className="north">
              <Compass size={hero ? 30 : 19} />
            </span>
            <span>
              Guided search
              {hero && (
                <b>
                  Find my match <ArrowRight size={15} />
                </b>
              )}
            </span>
          </button>
          {showAdvisor && aiButton}
        </>
      )}
      {open === "guide" && (
        <Guide
          properties={properties}
          close={() => setOpen(null)}
          ask={() => launch("advisor")}
        />
      )}
      {open === "advisor" && (
        <Advisor
          properties={properties}
          close={() => setOpen(null)}
          guided={() => launch("guide")}
        />
      )}
    </>
  );
}

function Guide({
  properties,
  close,
  ask,
}: Props & { close: () => void; ask: () => void }) {
  const [step, go] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [type, setType] = useState("");
  const [lifestyle, setLifestyle] = useState("");
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [maxPrice, setMax] = useState("");
  const [bedrooms, setBeds] = useState("");
  const [canScrollDown, setCanScrollDown] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const locationId = useId();
  const bedsId = useId();

  function syncScrollCue() {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 14);
  }

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    scrollRef.current?.scrollTo(0, 0);
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }, [step]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(syncScrollCue);
    el.addEventListener("scroll", syncScrollCue, { passive: true });
    const ro =
      "ResizeObserver" in window ? new ResizeObserver(syncScrollCue) : null;
    ro?.observe(el);
    window.addEventListener("resize", syncScrollCue);
    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener("scroll", syncScrollCue);
      ro?.disconnect();
      window.removeEventListener("resize", syncScrollCue);
    };
  }, [step, city, type, purpose, location, bedrooms, lifestyle, maxPrice]);

  const available = properties.filter((p) => !p.soldOut);
  const buying = purpose === "Sale";
  const pool = filterProperties(available, { purpose });
  const group = filterProperties(pool, { type });
  const cityPool = city
    ? group.filter((p) => p.location.toLowerCase().includes(city.toLowerCase()))
    : group;
  const types = Array.from(new Set(pool.map((p) => p.type))).sort();
  const availableCities = CITIES.filter((c) =>
    group.some((p) => p.location.toLowerCase().includes(c.toLowerCase())),
  );
  const areas = Array.from(new Set(cityPool.map((p) => p.location))).sort();
  const beds = Array.from(
    new Set(cityPool.map((p) => p.bedrooms).filter(Boolean)),
  ).sort((a, b) => a - b);

  const effectiveLocation = location || city;
  const params = new URLSearchParams({ availability: "Available", purpose });
  if (type) params.set("type", type);
  if (effectiveLocation) params.set("location", effectiveLocation);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (lifestyle) params.set("lifestyle", lifestyle);
  if (bedrooms) params.set("bedrooms", bedrooms);

  const valid = !maxPrice || (/^\d+$/.test(maxPrice) && Number(maxPrice) > 0);
  const candidates = valid
    ? filterProperties(cityPool, { location, maxPrice, bedrooms })
    : [];
  const choices = lifestyles.filter((k) =>
    candidates.some((p) => fitsPreference(p, k)),
  );
  const matched = lifestyle
    ? candidates.filter((p) => fitsPreference(p, lifestyle))
    : candidates;
  const matches = matched.length;
  const activePrices = cityPool.map((p) => p.price).sort((a, b) => a - b);
  const minAvail = activePrices.length
    ? activePrices[0]
    : buying
      ? 5000000
      : 50000;
  const maxAvail = activePrices.length
    ? activePrices[activePrices.length - 1]
    : buying
      ? 200000000
      : 1000000;
  const stepSize =
    maxAvail >= 10000000 ? 1000000 : maxAvail >= 500000 ? 25000 : 10000;
  const sliderMin = Math.floor(minAvail / stepSize) * stepSize;
  const sliderMax = Math.max(
    sliderMin + stepSize,
    Math.ceil(maxAvail / stepSize) * stepSize,
  );
  const sliderValue =
    valid && maxPrice
      ? Math.min(sliderMax, Math.max(sliderMin, Number(maxPrice)))
      : sliderMax;
  const fillPct =
    sliderMax > sliderMin
      ? ((sliderValue - sliderMin) / (sliderMax - sliderMin)) * 100
      : 100;
  const milestones = buying
    ? [20000000, 30000000, 50000000, 75000000, 100000000, 150000000, 200000000]
    : [100000, 150000, 250000, 350000, 500000, 750000, 1000000];
  const budgetPresets = Array.from(
    new Set([
      ...milestones.filter((m) => m > sliderMin && m <= sliderMax),
      ...(activePrices.length ? [maxAvail] : []),
    ]),
  )
    .sort((a, b) => a - b)
    .slice(0, 4);

  const message = [
    "Hello " +
      agencyConfig.name +
      ", please help me " +
      (buying ? "buy" : "rent") +
      " a property" +
      (effectiveLocation ? " in " + effectiveLocation : "") +
      ".",
    type && "Property type: " + type,
    maxPrice &&
      "Maximum budget: PKR " + Number(maxPrice).toLocaleString("en-PK"),
    lifestyle && "Lifestyle: " + lifestyle,
    bedrooms && "Minimum bedrooms: " + bedrooms,
    "Could you share suitable options?",
  ]
    .filter(Boolean)
    .join("\n");

  function resetPreferences() {
    setLifestyle("");
    setCity("");
    setLocation("");
    setMax("");
    setBeds("");
  }
  function pickPurpose(next: string) {
    if (next !== purpose) {
      setType("");
      resetPreferences();
    }
    setPurpose(next);
    go(2);
  }
  function pickType(next: string) {
    if (next !== type) resetPreferences();
    setType(next);
    go(3);
  }
  function pickCity(next: string) {
    setCity(next);
    setLocation("");
    setMax("");
    setBeds("");
  }

  return (
    <ToolDialog variant="guide" title="Guided search" onClose={close}>
      <div className="progress-steps" aria-label={"Step " + step + " of 4"}>
        {["Goal", "Type", "Budget", "Lifestyle"].map((s, i) => (
          <span
            key={s}
            className={
              i + 1 === step ? "current" : i + 1 < step ? "reached" : ""
            }
            aria-current={i + 1 === step ? "step" : undefined}
          >
            <b>{i + 1}</b>
            {s}
          </span>
        ))}
      </div>

      <div className={"guide-body-wrap" + (canScrollDown ? " has-more" : "")}>
        <div className="guide-body" ref={scrollRef}>
          <h2 ref={heading} tabIndex={-1}>
            {step === 1 ? (
              <>
                Find your dream home in <em>30 seconds.</em>
              </>
            ) : step === 2 ? (
              <>
                What would you like to <em>{buying ? "buy" : "rent"}?</em>
              </>
            ) : step === 3 ? (
              <>
                Area &amp; <em>budget</em>
              </>
            ) : (
              <>
                Your <em>lifestyle</em>
              </>
            )}
          </h2>

          {step === 1 && (
            <>
              <p className="muted guide-lead">Would you like to buy or rent?</p>
              <div className="guide-options">
                {["Sale", "Rent"].map((v, i) => {
                  const count = available.filter((p) => p.purpose === v).length;
                  const Icon = i === 0 ? House : KeyRound;
                  return (
                    <button
                      type="button"
                      key={v}
                      disabled={!count}
                      onClick={() => pickPurpose(v)}
                    >
                      <span className="guide-option-icon">
                        <Icon size={24} />
                      </span>
                      <span className="guide-option-arrow">
                        <ArrowRight size={16} />
                      </span>
                      <strong className="serif">
                        {i === 0 ? "Buy" : "Rent"}
                      </strong>
                      <span className="guide-count">
                        {count} {count === 1 ? "property" : "properties"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button type="button" className="guide-ai" onClick={ask}>
                <Sparkles size={20} />
                <span>
                  <b>AI Property Advisor</b>
                  <small>Roman Urdu mein apni zaroorat likhein</small>
                </span>
                <ArrowRight size={18} />
              </button>
              {!available.length && (
                <WhatsAppButton label="Ask about upcoming properties" />
              )}
              <div className="guide-footer">
                <Link className="text-link" href="/properties" onClick={close}>
                  Browse all listings <ArrowRight size={16} />
                </Link>
                <button type="button" className="muted" onClick={close}>
                  Skip for now
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="muted guide-lead">
                Choose a category to see matching cities and price ranges.
              </p>
              <div className="type-list">
                {["", ...types].map((t) => {
                  const Icon = t ? typeIcon(t) : Layers;
                  const count = t
                    ? pool.filter((p) => p.type === t).length
                    : pool.length;
                  return (
                    <button key={t} type="button" onClick={() => pickType(t)}>
                      <span className="type-icon">
                        <Icon size={18} />
                      </span>
                      <strong>{t || "Any property type"}</strong>
                      <span className="type-count">{count}</span>
                      <ChevronRight size={18} />
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="guide-summary">
                <span>{buying ? "Buy" : "Rent"}</span>
                <span>{type || "All types"}</span>
                <span>{city || "All cities"}</span>
              </div>

              {availableCities.length > 1 && (
                <div
                  className="guide-city-pills"
                  role="group"
                  aria-label="Choose city"
                >
                  <button
                    type="button"
                    aria-pressed={!city}
                    onClick={() => pickCity("")}
                  >
                    All cities
                  </button>
                  {availableCities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={city === c}
                      onClick={() => pickCity(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}

              <div className="fields">
                <div className="field-wrap">
                  <label className="field-label" htmlFor={locationId}>
                    Preferred area
                  </label>
                  <CustomSelect
                    id={locationId}
                    value={location}
                    onChange={setLocation}
                    variant="field"
                    ariaLabel="Preferred area"
                    options={[
                      {
                        value: "",
                        label: city ? "All " + city : "All locations",
                      },
                      ...areas.map((a) => ({
                        value: a,
                        label: city ? a.replace(", " + city, "") : a,
                      })),
                    ]}
                  />
                </div>
                {beds.length > 0 && (
                  <div className="field-wrap">
                    <label className="field-label" htmlFor={bedsId}>
                      Min bedrooms
                    </label>
                    <CustomSelect
                      id={bedsId}
                      value={bedrooms}
                      onChange={setBeds}
                      variant="field"
                      ariaLabel="Min bedrooms"
                      options={[
                        { value: "", label: "Any" },
                        ...beds.map((n) => ({
                          value: String(n),
                          label: n + "+",
                        })),
                      ]}
                    />
                  </div>
                )}
                <div className="field-wrap budget-box">
                  <div className="budget-head">
                    <label className="field-label" htmlFor="guide-budget-input">
                      Max budget (PKR)
                    </label>
                    <span
                      className={
                        "budget-badge" + (valid && maxPrice ? " is-set" : "")
                      }
                    >
                      {valid && maxPrice
                        ? "Up to " + formatPrice(+maxPrice)
                        : "Any budget"}
                    </span>
                  </div>
                  <p className="budget-range-note">
                    {activePrices.length && minAvail !== maxAvail
                      ? "Available range: " +
                        formatPrice(minAvail) +
                        " – " +
                        formatPrice(maxAvail)
                      : activePrices.length
                        ? "Available price: " + formatPrice(maxAvail)
                        : "Range: " +
                          formatPrice(sliderMin) +
                          " – " +
                          formatPrice(sliderMax)}
                  </p>
                  <input
                    type="range"
                    className="budget-slider"
                    aria-label="Max budget slider"
                    min={sliderMin}
                    max={sliderMax}
                    step={stepSize}
                    value={sliderValue}
                    style={{
                      background: `linear-gradient(90deg, var(--green) ${fillPct}%, #dfdfd5 ${fillPct}%)`,
                    }}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setMax(next >= sliderMax ? "" : String(next));
                    }}
                  />
                  <div className="budget-scale">
                    <span>{formatPrice(sliderMin)}</span>
                    <span>{formatPrice(sliderMax)}</span>
                  </div>
                  <div className="budget-chips">
                    <button
                      type="button"
                      className={!maxPrice ? "is-active" : ""}
                      onClick={() => setMax("")}
                    >
                      Any
                    </button>
                    {budgetPresets.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        className={
                          maxPrice === String(amount) ? "is-active" : ""
                        }
                        onClick={() => setMax(String(amount))}
                      >
                        {formatPrice(amount).replace("PKR ", "")}
                      </button>
                    ))}
                  </div>
                  <input
                    id="guide-budget-input"
                    className="budget-input"
                    inputMode="numeric"
                    placeholder={
                      buying
                        ? "Exact amount (e.g. 50000000)"
                        : "Exact amount (e.g. 250000)"
                    }
                    value={maxPrice}
                    aria-invalid={!valid}
                    maxLength={14}
                    onChange={(e) =>
                      setMax(e.target.value.replace(/[,\s]/g, ""))
                    }
                  />
                </div>
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <p className="muted">
                {choices.length
                  ? "Choose a priority, or see every match."
                  : "Here are your matches based on your preferences."}
              </p>
              <div className="lifestyle-picks">
                <button
                  type="button"
                  aria-pressed={!lifestyle}
                  onClick={() => setLifestyle("")}
                >
                  Any
                </button>
                {choices.map((k) => (
                  <button
                    type="button"
                    key={k}
                    aria-pressed={lifestyle === k}
                    onClick={() => setLifestyle(lifestyle === k ? "" : k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <p className="muted">
                Demo listings · {effectiveLocation || "All locations"}
                {maxPrice ? " · Up to " + formatPrice(+maxPrice) : ""}
              </p>
              <MatchList items={matched.slice(0, 3)} close={close} />
            </>
          )}
        </div>
        {canScrollDown && (
          <button
            type="button"
            className="guide-scroll-cue"
            onClick={() =>
              scrollRef.current?.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
              })
            }
          >
            <ChevronDown size={15} aria-hidden="true" />
            <span>{step === 3 ? "Scroll for budget" : "Scroll for more"}</span>
          </button>
        )}
      </div>

      {step >= 3 && (
        <div className="guide-sticky-footer">
          <div className="guide-footer-meta">
            <button
              type="button"
              className="text-link previous"
              onClick={() => {
                setLifestyle("");
                go(step - 1);
              }}
            >
              <ArrowLeft size={15} />
              Back
            </button>
            <p
              className={
                "match-count" + (!valid || !matches ? " is-empty" : "")
              }
              role="status"
            >
              {!valid
                ? "Enter a valid PKR amount"
                : matches
                  ? matches +
                    (matches === 1 ? " available match" : " available matches")
                  : "No matches"}
            </p>
          </div>
          <div className="guide-actions">
            {matches && step === 3 ? (
              <button type="button" className="action" onClick={() => go(4)}>
                Next · Lifestyle <ArrowRight size={16} />
              </button>
            ) : matches ? (
              <Link
                className="action"
                href={"/properties?" + params.toString()}
                onClick={close}
              >
                View {matches === 1 ? "property" : "properties"}{" "}
                <ArrowRight size={17} />
              </Link>
            ) : (
              <button
                type="button"
                className="action"
                onClick={() => {
                  resetPreferences();
                  go(3);
                }}
              >
                Reset preferences
              </button>
            )}
            {valid && (
              <WhatsAppButton
                label="Ask on WhatsApp"
                className="text-link guide-wa"
                message={message}
              />
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="guide-sticky-footer guide-back-only">
          <button
            type="button"
            className="text-link previous"
            onClick={() => go(step - 1)}
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>
      )}
    </ToolDialog>
  );
}
