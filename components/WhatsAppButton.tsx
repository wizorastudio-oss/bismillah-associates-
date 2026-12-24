"use client";
import { useEffect, useState, createContext, useContext } from "react";
import { whatsappUrl } from "@/lib/agency-config";
import {
  propertyInquiryMessage,
  requirementMessage,
} from "@/lib/property-utils";
import type { Property } from "@/lib/types";
export const EnquiryContext = createContext({
  draft: "",
  setDraft: (_message: string) => {},
});
export function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path stroke="currentColor" d="M4.1 17.1a9.6 9.6 0 1 1 3.1 3L2.5 21.5Z" />
      <path
        fill="currentColor"
        d="M8 6.8q-.8.4-1 1.7c-.4 2.8 4.6 8.6 8.4 8.3 1.5-.2 2.3-1.2 2.2-2.3 0-.3-2.7-1.6-3-1.5-.4.1-1 1.2-1.3 1.2-1 0-3.5-2.5-3.6-3.2-.1-.5 1-1.1 1-1.6L9.5 6.9Q9 6.5 8 6.8"
      />
    </svg>
  );
}
export function WhatsAppButton({
  message,
  label = "WhatsApp",
  className = "action",
  property,
}: {
  message?: string;
  label?: string;
  className?: string;
  property?: Property;
}) {
  const { draft } = useContext(EnquiryContext);
  const [origin, setOrigin] = useState(
    "https://bismillah-associates.wizora.studio",
  );
  useEffect(() => setOrigin(window.location.origin), []);
  return (
    <a
      href={whatsappUrl(
        property
          ? propertyInquiryMessage(property, origin)
          : message || draft || requirementMessage(),
      )}
      target="_blank"
      rel="noreferrer"
      className={className}
      aria-label={property ? label + " about " + property.title : label}
    >
      <WhatsAppIcon />
      <span>{label}</span>
    </a>
  );
}
