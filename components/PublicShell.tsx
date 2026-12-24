"use client";
import { EnquiryContext } from "./WhatsAppButton";
import { useState } from "react";
import { ShortlistProvider } from "./Shortlist";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { PropertyChat } from "./PropertyChat";
export function PublicShell({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState("");
  return (
    <EnquiryContext.Provider value={{ draft, setDraft }}>
      <div className="site">
        <ShortlistProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <PropertyChat />
        </ShortlistProvider>
      </div>
    </EnquiryContext.Provider>
  );
}
