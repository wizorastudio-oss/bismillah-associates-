"use client";
import { useState } from "react";
import { CalendarDays, Printer } from "lucide-react";
import { agencyConfig as agency, whatsappUrl } from "@/lib/agency-config";
import { formatPrice, propertyInquiryMessage } from "@/lib/property-utils";
import type { Property } from "@/lib/types";
import { Photo } from "./Photo";
import { ToolDialog } from "./ToolDialog";
import { WhatsAppButton } from "./WhatsAppButton";
import { CopyLink } from "./SearchTools";
import { SaveButton } from "./Shortlist";

type Props = { property: Property };
const zone = { timeZone: "Asia/Karachi" };
function dayOf(date: Date) {
  return new Intl.DateTimeFormat("sv-SE", {
    ...zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
function dateError(date: string, time: string) {
  const now = new Date();
  const today = dayOf(now);
  const clock = new Intl.DateTimeFormat("en-GB", {
    ...zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  if (!date) return "Choose a date for your visit.";
  if (date < today) return "Choose today or a future date (PKT).";
  if (date === today && time && time <= clock)
    return "Choose a later time (PKT).";
  return "";
}
function Visit({ property: p, close }: Props & { close: () => void }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const today = new Date();
  const when = date
    ? new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", {
        ...zone,
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const message =
    propertyInquiryMessage(p, window.location.origin) +
    "\nI would like to visit on " +
    when +
    (time
      ? " at " + time + " Pakistan time (PKT)"
      : " at a time convenient for the team") +
    ". Could you confirm a suitable time?";
  return (
    <ToolDialog title="Viewing request" onClose={close} variant="visit">
      <h2>
        Plan a <em>visit</em>
      </h2>
      <div className="visit-summary">
        <Photo src={p.image} alt="Sample property photo" sizes="120px" />
        <div>
          <h3>{p.title}</h3>
          <p>{p.location}</p>
        </div>
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const problem = dateError(date, time);
          setError(problem);
          if (problem) return;
          window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
        }}
      >
        <p className="time-label">Preferred date · Pakistan time (PKT)</p>
        <div className="date-options">
          {Array.from({ length: 4 }, (_, i) => {
            const next = new Date(today.getTime() + (i + 1) * 86400000);
            const value = dayOf(next);
            return (
              <button
                type="button"
                key={value}
                aria-pressed={date === value}
                onClick={() => {
                  setDate(value);
                  setError("");
                }}
              >
                {next.toLocaleDateString("en-GB", {
                  ...zone,
                  weekday: "short",
                })}
                <b>
                  {next.toLocaleDateString("en-GB", {
                    ...zone,
                    day: "numeric",
                    month: "short",
                  })}
                </b>
              </button>
            );
          })}
        </div>
        <div className="fields">
          <label>
            Visit date
            <input
              type="date"
              value={date}
              min={dayOf(today)}
              required
              onChange={(e) => {
                setDate(e.target.value);
                setError("");
              }}
            />
          </label>
          <label>
            Time (optional)
            <input
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                setError("");
              }}
            />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <p className="muted">
          Review the request in WhatsApp before sending. The agency will need to
          confirm the visit.
        </p>
        <button className="action" type="submit">
          Continue to WhatsApp
        </button>
      </form>
    </ToolDialog>
  );
}

export function VisitButton({ property: p }: Props) {
  const [open, setOpen] = useState(false);
  return p.soldOut ? (
    <WhatsAppButton
      className="text-link"
      label="Find similar properties"
      message={
        "Hello " +
        agency.name +
        ", could you help me find an alternative to " +
        p.title +
        " in " +
        p.location +
        "?"
      }
    />
  ) : (
    <>
      <button
        type="button"
        className="action request-visit"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <CalendarDays size={17} />
        Request a viewing
      </button>
      {open && <Visit property={p} close={() => setOpen(false)} />}
    </>
  );
}
export function PropertyTools({ property: p }: Props) {
  return (
    <div className="sheet-tools">
      <CopyLink path={"/properties/" + p.id} />
      <button className="text-link" onClick={() => window.print()}>
        <Printer size={17} />
        Print sheet
      </button>
      <SaveButton property={p} withText />
    </div>
  );
}

export function PrintSheet({ property: p }: Props) {
  const images = Array.from(
    new Set([p.image, ...(p.gallery || [])].filter(Boolean)),
  ).slice(0, 3);
  return (
    <article className="print-sheet">
      <header>
        <img src={agency.logoPath} width={62} height={62} alt="" />
        <div>
          <strong className="serif">{agency.name}</strong>
          <p>{agency.tagline}</p>
        </div>
        <b>
          Pakistan
          <br />
          Property sheet
        </b>
      </header>
      <p className="kicker">
        Demo listing · {p.type} for {p.purpose} ·{" "}
        {p.soldOut ? "Sold out" : "Available"}
      </p>
      <h2>{p.title}</h2>
      <p>{p.location}</p>
      <section className={"print-images images-" + images.length}>
        {images.map((src, i) => (
          <Photo
            key={src}
            src={src}
            alt={"Sample " + (i + 1)}
            sizes={
              i === 0
                ? "(max-width: 900px) 100vw, 62vw"
                : "(min-width:800px) 33vw, 125px"
            }
          />
        ))}
      </section>
      <div className="print-facts">
        <strong>{formatPrice(p.price)}</strong>
        <b>{p.area}</b>
        {p.bedrooms > 0 && (
          <b>
            {p.bedrooms} bed{p.bedrooms !== 1 ? "s" : ""}
          </b>
        )}
        {p.bathrooms > 0 && (
          <b>
            {p.bathrooms} bath{p.bathrooms !== 1 ? "s" : ""}
          </b>
        )}
      </div>
      <p>{p.description}</p>
      {!!p.features.length && (
        <ul>
          {p.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <footer>
        <h3>
          {agency.whatsappDisplay} · {agency.email}
        </h3>
        <p>{agency.address}</p>
        <p className="muted">
          Sample images. Confirm the price, details and availability with the
          agency.
        </p>
      </footer>
    </article>
  );
}
