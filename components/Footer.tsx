import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Brand } from "./Header";
import { WhatsAppButton } from "./WhatsAppButton";
import {
  agencyConfig as agency,
  telephone,
  directions,
} from "@/lib/agency-config";

export function Contacts() {
  return (
    <>
      <a className="inline-item" href={telephone}>
        <Phone size={17} />
        {agency.whatsappDisplay}
      </a>
      <a className="inline-item" href={"mailto:" + agency.email}>
        <Mail size={17} />
        {agency.email}
      </a>
      <p className="office-address">
        <MapPin size={17} />
        {agency.address}
      </p>
      <a
        className="text-link"
        href={directions}
        target="_blank"
        rel="noreferrer"
      >
        Get directions <ArrowUpRight size={18} />
      </a>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Brand />
            <WhatsAppButton label="Talk on WhatsApp" className="action ghost" />
          </div>
          <div>
            <Link href="/properties">Properties</Link>
            <Link href="/map">Map Search</Link>
            <Link href="/#about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <Contacts />
          </div>
        </div>
        <div className="disclosure">
          <span>
            © {new Date().getFullYear()} {agency.name} · Karachi · Islamabad ·
            Lahore
          </span>
          <span>
            Demo website · Sample listings, photography and team profiles
          </span>
          <Link href="/admin">Admin demo</Link>
        </div>
      </div>
    </footer>
  );
}
