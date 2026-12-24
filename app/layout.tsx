import type { Metadata, Viewport } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import "./public.css";
import "./collection.css";
import "./architecture.css";
import "./advisor.css";
import "./chat.css";
import { agencyConfig as agency } from "@/lib/agency-config";

export const metadata: Metadata = {
  icons: { icon: agency.logoPath },
  title: {
    default:
      agency.name +
      " | " +
      agency.tagline +
      " — Karachi, Islamabad & Lahore",
    template: "%s | " + agency.name,
  },
  description:
    "Browse homes, commercial spaces and plots for sale and rent across Karachi, Islamabad and Lahore. Contact Bismillah Associates for property and investment guidance. Demo listings.",
};
export const viewport: Viewport = { viewportFit: "cover" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
