"use client";
import { ShortlistButton } from "./Shortlist";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { agencyConfig as agency } from "@/lib/agency-config";
import { WhatsAppButton } from "./WhatsAppButton";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label={agency.name + " home"}>
      <Image src={agency.logoPath} alt="" width={112} height={112} priority />
      <span>
        <strong>{agency.name}</strong>
        <small>{agency.tagline}</small>
      </span>
    </Link>
  );
}
export function Header() {
  const [open, setOpen] = useState(false),
    toggle = useRef<HTMLButtonElement>(null),
    path = usePathname();
  useEffect(() => {
    if (open)
      document.querySelector<HTMLAnchorElement>("#navigation a")?.focus();
  }, [open]);
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap top-inner">
        <Brand />
        <nav id="navigation" className={open ? "expanded" : ""}>
          {[
            ["/", "Home"],
            ["/properties", "Properties"],
            ["/map", "Map Search"],
            ["/#about", "About"],
            ["/contact", "Contact"],
          ].map(([url, name]) => (
            <Link
              key={url}
              href={url}
              aria-current={path === url ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <ShortlistButton />
          <WhatsAppButton label="WhatsApp" />
        </div>
        <button
          className="menu-toggle"
          ref={toggle}
          aria-controls="navigation"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
