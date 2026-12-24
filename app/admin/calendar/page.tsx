"use client";

import { CalendarDays } from "lucide-react";
import { useProperties } from "@/lib/use-properties";

const days = Array.from({ length: 35 }, (_, index) => index + 1);
const bookedDays = [3, 4, 8, 12, 13, 14, 21, 22, 29];
const limitedDays = [6, 17, 25, 31];

export default function AdminCalendarPage() {
  const { properties } = useProperties();

  return (
    <div>
      <div>
        <p className="eyebrow">Calendar</p>
        <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Booking calendar</h1>
        <p className="mt-3 text-sm font-semibold text-charcoal/58">Demo availability calendar for furnished apartments and vacation homes.</p>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="premium-card p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3"><CalendarDays className="h-6 w-6 text-gold" aria-hidden="true" /><h2 className="text-xl font-black text-ink">July 2026</h2></div>
            <div className="flex flex-wrap gap-3 text-xs font-bold text-charcoal/60"><span>Available</span><span className="text-amber-700">Limited</span><span className="text-rose-700">Booked</span></div>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-2 text-center text-xs font-black text-charcoal/50">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {days.map((day) => {
              const booked = bookedDays.includes(day);
              const limited = limitedDays.includes(day);
              return <div key={day} className={`min-h-16 rounded-2xl p-2 text-sm font-black sm:min-h-20 ${booked ? "bg-rose-50 text-rose-700 ring-1 ring-rose-100" : limited ? "bg-amber-50 text-amber-700 ring-1 ring-amber-100" : "bg-ivory text-ink ring-1 ring-gold/15"}`}><span>{day}</span><p className="mt-2 hidden text-[10px] font-bold sm:block">{booked ? "Booked" : limited ? "Limited" : "Open"}</p></div>;
            })}
          </div>
        </section>

        <aside className="grid gap-4 self-start">
          {properties.slice(0, 4).map((property, index) => (
            <div key={property.id} className="rounded-[24px] border border-mist bg-white p-4 shadow-subtle">
              <div className="flex gap-3"><img src={property.image} alt={property.title} className="h-16 w-20 rounded-2xl object-cover" /><div className="min-w-0"><p className="truncate text-sm font-black text-ink">{property.title}</p><p className="mt-1 text-xs font-bold text-charcoal/55">{index + 1} active booking blocks</p></div></div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
