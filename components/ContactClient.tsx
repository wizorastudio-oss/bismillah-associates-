"use client";
import type { FormEvent } from "react";
import { useState, useContext, useRef, useId } from "react";
import { agencyConfig as agency, whatsappUrl } from "@/lib/agency-config";
import {
  propertyInquiryMessage,
  todayIso,
  propertyTypes,
} from "@/lib/property-utils";
import { useLeads } from "@/lib/use-leads";
import type { Property } from "@/lib/types";
import { Contacts } from "./Footer";
import { PropertyMap } from "./PropertyMap";
import { WhatsAppIcon, EnquiryContext } from "./WhatsAppButton";
import { CustomSelect } from "./CustomSelect";

export function EnquiryForm({ property }: { property?: Property }) {
  const { setDraft } = useContext(EnquiryContext);
  const { addLead } = useLeads(),
    [error, setError] = useState(""),
    [purpose, setPurpose] = useState(""),
    [propertyType, setPropertyType] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const purposeId = useId();
  const typeId = useId();

  function syncDraft(override?: { purpose?: string; type?: string }) {
    if (property || !formRef.current) return;
    const data = new FormData(formRef.current);
    const values: Record<string, string> = {
      purpose: override?.purpose ?? String(data.get("purpose") || ""),
      area: String(data.get("area") || ""),
      type: override?.type ?? String(data.get("type") || ""),
      budget: String(data.get("budget") || ""),
    };
    setDraft(
      [
        "Hello, I need help finding a property in Karachi, Islamabad or Lahore.",
        ...["purpose", "area", "type", "budget"]
          .filter((k) => values[k])
          .map((k) => k + ": " + values[k]),
      ].join("\n"),
    );
  }
  function continueEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) || "").trim();
    const name = value("name"),
      phone = value("phone");
    if (
      !name ||
      phone.replace(/\D/g, "").length < 7 ||
      (!property &&
        !value("message") &&
        !["purpose", "area", "type", "budget"].some(value))
    ) {
      setError(
        "Please enter your name, a valid phone number and a property requirement.",
      );
      return;
    }
    const message = [
      property
        ? propertyInquiryMessage(property, window.location.origin)
        : "Hello " +
          agency.name +
          ", I need help finding a property in Karachi, Islamabad or Lahore.",
      ...["purpose", "area", "type", "budget"]
        .filter(value)
        .map((k) => k + (k === "budget" ? " (PKR): " : ": ") + value(k)),
      value("message"),
      name,
      phone,
      value("email"),
    ]
      .filter(Boolean)
      .join("\n");
    setError("");
    if (data.has("save")) {
      try {
        addLead({
          id: "lead-" + Date.now().toString(36),
          name,
          phone,
          propertyTitle: property?.title || "General property requirement",
          message,
          date: todayIso(),
          status: "New",
        });
      } catch {
        setError(
          "Local storage unavailable. Uncheck the demo copy option to continue.",
        );
        return;
      }
    }
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  }
  return (
    <form
      ref={formRef}
      className="fields enquiry"
      onSubmit={continueEnquiry}
      onChange={() => syncDraft()}
    >
      <label>
        Name
        <input autoComplete="name" required name="name" />
      </label>
      <label>
        Phone
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          pattern="[0-9+\(\) \-]{7,24}"
          title="Use 7–24 characters, including your area code."
        />
      </label>
      {!property && (
        <>
          <label className="wide">
            Email (optional)
            <input name="email" type="email" autoComplete="email" />
          </label>
          <div className="field-wrap">
            <label className="field-label" htmlFor={purposeId}>
              Purpose
            </label>
            <CustomSelect
              id={purposeId}
              name="purpose"
              value={purpose}
              onChange={(next) => {
                setPurpose(next);
                syncDraft({ purpose: next });
              }}
              variant="field"
              ariaLabel="Purpose"
              options={[
                { value: "", label: "Choose" },
                ...["Buy", "Rent", "Sell", "Investment guidance"].map((t) => ({
                  value: t,
                  label: t,
                })),
              ]}
            />
          </div>
          <div className="field-wrap">
            <label className="field-label" htmlFor={typeId}>
              Property type
            </label>
            <CustomSelect
              id={typeId}
              name="type"
              value={propertyType}
              onChange={(next) => {
                setPropertyType(next);
                syncDraft({ type: next });
              }}
              variant="field"
              ariaLabel="Property type"
              options={[
                { value: "", label: "Any type" },
                ...propertyTypes.map((t) => ({ value: t, label: t })),
              ]}
            />
          </div>
          <label>
            Preferred area
            <input name="area" />
          </label>
          <label>
            Budget (PKR)
            <input name="budget" placeholder="e.g. 2 Crore" />
          </label>
        </>
      )}
      <label className="wide">
        {property ? "Your question (optional)" : "What do you need?"}
        <textarea name="message" rows={3} maxLength={1000} />
      </label>
      <label className="wide inline-item">
        <input type="checkbox" name="save" />
        Save a demo copy in this browser’s admin leads
      </label>
      {error && (
        <p className="wide" role="alert">
          {error}
        </p>
      )}
      <button className="action wide">
        <WhatsAppIcon />
        Continue on WhatsApp
      </button>
      <p className="muted wide">Review and send your message in WhatsApp.</p>
    </form>
  );
}
export function ContactClient() {
  return (
    <section className="wrap block-space contact-page">
      <div className="split contact">
        <div>
          <p className="kicker">Contact · Karachi · Islamabad · Lahore</p>
          <h1>
            Tell us what you’re <em>looking for.</em>
          </h1>
          <div className="contact-items">
            <Contacts />
            <figure className="contact-photo">
              <img src="/coast-small.webp" alt="" width="1100" height="504" />
              <figcaption>Architectural illustration</figcaption>
            </figure>
          </div>
        </div>
        <div className="panel">
          <h2>Property enquiry</h2>
          <EnquiryForm />
        </div>
      </div>
      <h2 className="mt-16 mb-6">Our office</h2>
      <PropertyMap properties={[]} showOffice />
    </section>
  );
}
