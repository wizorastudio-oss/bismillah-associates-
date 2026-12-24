"use client";

import { useCallback, useEffect, useState } from "react";
import seedLeads from "@/data/leads.json";
import type { Lead, LeadStatus } from "@/lib/types";

const STORAGE_KEY = "bismillah-associates-leads";
const UPDATE_EVENT = "ba-leads-updated";
const initialLeads = seedLeads as Lead[];

function readLeads() {
  if (typeof window === "undefined") return initialLeads;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Lead[]) : initialLeads;
  } catch {
    return initialLeads;
  }
}

function writeLeads(leads: Lead[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);

  useEffect(() => {
    setLeads(readLeads());

    const sync = () => setLeads(readLeads());
    window.addEventListener("storage", sync);
    window.addEventListener(UPDATE_EVENT, sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(UPDATE_EVENT, sync);
    };
  }, []);

  const persist = useCallback((next: Lead[]) => {
    setLeads(next);
    writeLeads(next);
  }, []);

  const addLead = useCallback(
    (lead: Lead) => {
      persist([lead, ...readLeads()]);
    },
    [persist]
  );

  const updateLeadStatus = useCallback(
    (id: string, status: LeadStatus) => {
      persist(readLeads().map((lead) => (lead.id === id ? { ...lead, status } : lead)));
    },
    [persist]
  );

  return { leads, addLead, updateLeadStatus };
}
