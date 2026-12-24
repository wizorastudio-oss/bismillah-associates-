"use client";

import { MessageCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { agencyConfig } from "@/lib/agency-config";
import { statusClass } from "@/lib/property-utils";
import { useLeads } from "@/lib/use-leads";
import type { LeadStatus } from "@/lib/types";
import { CustomSelect } from "@/components/CustomSelect";

const statuses: LeadStatus[] = ["New", "Contacted", "Closed"];

function replyUrl(phone: string, propertyTitle: string) {
  let number = phone.replace(/\D/g, "");

  if (number.startsWith("0")) number = `92${number.slice(1)}`;

  const message = `Hello, this is ${agencyConfig.name}. We received your inquiry about ${propertyTitle}. How may we assist you further?`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function AdminLeadsTable() {
  const { leads, updateLeadStatus } = useLeads();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      const searchable = `${lead.name} ${lead.phone} ${lead.propertyTitle} ${lead.message}`.toLowerCase();
      if (query && !searchable.includes(query.toLowerCase())) return false;
      if (status && lead.status !== status) return false;
      return true;
    });
  }, [leads, query, status]);

  return (
    <div>
      <div>
        <p className="eyebrow">Leads</p>
        <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Inquiries and follow-ups</h1>
        <p className="mt-3 text-sm font-semibold text-charcoal/58">Track every inquiry and reply directly on WhatsApp.</p>
      </div>

      <div className="premium-card mt-8 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
            <input className="field pl-11" placeholder="Search leads, phone, property" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <CustomSelect
            variant="admin"
            value={status}
            onChange={setStatus}
            ariaLabel="Filter by lead status"
            options={[
              { value: "", label: "All statuses" },
              ...statuses.map((item) => ({ value: item, label: item })),
            ]}
          />
          <div className="inline-flex items-center justify-center rounded-2xl border border-mist bg-ivory px-4 py-3 text-sm font-black text-ink">
            {filtered.length} leads
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[24px] border border-mist bg-white shadow-subtle">
        <div className="overflow-x-auto">
          <table className="min-w-[1060px] w-full text-left text-sm">
            <thead className="bg-ivory text-xs uppercase text-charcoal/58">
              <tr>
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Interested Property</th>
                <th className="px-5 py-4">Message</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Reply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {filtered.map((lead) => (
                <tr key={lead.id} className="align-top transition hover:bg-porcelain/70">
                  <td className="px-5 py-4 font-black text-ink">{lead.name}</td>
                  <td className="px-5 py-4 font-semibold text-charcoal/70">{lead.phone}</td>
                  <td className="px-5 py-4 font-semibold text-charcoal/70">{lead.propertyTitle}</td>
                  <td className="max-w-md px-5 py-4 leading-6 text-charcoal/65">{lead.message}</td>
                  <td className="px-5 py-4 text-charcoal/60">{lead.date}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-black ring-1 ${statusClass(lead.status)}`}>{lead.status}</span>
                      <CustomSelect
                        variant="admin-sm"
                        value={lead.status}
                        placeholder={lead.status}
                        onChange={(next) => updateLeadStatus(lead.id, next as LeadStatus)}
                        ariaLabel={`Status for ${lead.name}`}
                        options={statuses.map((item) => ({ value: item, label: item }))}
                      />
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <a href={replyUrl(lead.phone, lead.propertyTitle)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-2xl bg-ink px-3 py-2 text-xs font-black text-white transition hover:bg-gold hover:text-ink">
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      WhatsApp Reply
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
