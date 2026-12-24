"use client";

import { MessageCircle } from "lucide-react";
import { agencyConfig } from "@/lib/agency-config";
import { statusClass } from "@/lib/property-utils";
import { useLeads } from "@/lib/use-leads";

function replyUrl(phone: string, apartment: string) {
  let number = phone.replace(/\D/g, "");
  if (number.startsWith("0")) number = `92${number.slice(1)}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hello, this is ${agencyConfig.name}. I am replying about your booking inquiry for ${apartment}.`)}`;
}

export default function AdminBookingsPage() {
  const { leads } = useLeads();
  const rows = leads.map((lead, index) => ({
    ...lead,
    checkIn: index === 0 ? "2026-06-28" : index === 1 ? "2026-07-01" : "2026-07-06",
    checkOut: index === 0 ? "2026-06-30" : index === 1 ? "2026-07-30" : "2026-07-13",
    guests: index === 0 ? 4 : index === 1 ? 2 : 6
  }));

  return (
    <div>
      <div>
        <p className="eyebrow">Bookings</p>
        <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Guest booking inquiries</h1>
        <p className="mt-3 text-sm font-semibold text-charcoal/58">Demo booking table for guest name, phone, apartment, dates, guests and status.</p>
      </div>

      <div className="mt-8 overflow-hidden rounded-[24px] border border-mist bg-white shadow-subtle">
        <div className="overflow-x-auto">
          <table className="min-w-[1080px] w-full text-left text-sm">
            <thead className="bg-ivory text-xs uppercase text-charcoal/58">
              <tr>
                <th className="px-5 py-4">Guest name</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Apartment</th>
                <th className="px-5 py-4">Check-in</th>
                <th className="px-5 py-4">Check-out</th>
                <th className="px-5 py-4">Guests</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Reply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {rows.map((booking) => (
                <tr key={booking.id} className="transition hover:bg-porcelain/70">
                  <td className="px-5 py-4 font-black text-ink">{booking.name}</td>
                  <td className="px-5 py-4 font-semibold text-charcoal/70">{booking.phone}</td>
                  <td className="px-5 py-4 font-semibold text-charcoal/70">{booking.propertyTitle}</td>
                  <td className="px-5 py-4 text-charcoal/65">{booking.checkIn}</td>
                  <td className="px-5 py-4 text-charcoal/65">{booking.checkOut}</td>
                  <td className="px-5 py-4 text-charcoal/65">{booking.guests}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-black ring-1 ${statusClass(booking.status)}`}>{booking.status}</span></td>
                  <td className="px-5 py-4 text-right"><a href={replyUrl(booking.phone, booking.propertyTitle)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-2xl bg-ink px-3 py-2 text-xs font-black text-white transition hover:bg-gold hover:text-ink"><MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />WhatsApp Reply</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
