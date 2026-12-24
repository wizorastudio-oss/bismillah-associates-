"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, CheckCircle2, Crown, MapPinned, PlusCircle, TrendingUp, Users } from "lucide-react";
import { AnimatedCount } from "@/components/AnimatedCount";
import { useLeads } from "@/lib/use-leads";
import { useProperties } from "@/lib/use-properties";
import { formatPrice } from "@/lib/property-utils";

export function AdminDashboard() {
  const { properties } = useProperties();
  const { leads } = useLeads();

  const rent = properties.filter((property) => property.purpose === "Rent").length;
  const sale = properties.filter((property) => property.purpose === "Sale").length;
  const featured = properties.filter((property) => property.featured).length;
  const mapped = properties.filter((property) => property.latitude && property.longitude).length;
  const newLeads = leads.filter((lead) => lead.status === "New").length;
  const typeCounts = ["Apartment", "House", "Shop", "Office", "Plot"].map((type) => ({
    type,
    count: properties.filter((property) => property.type === type).length
  }));
  const maxType = Math.max(...typeCounts.map((item) => item.count), 1);

  const cards = [
    { label: "Total Properties", value: properties.length, icon: Building2, trend: "+18% inventory" },
    { label: "For Rent", value: rent, icon: TrendingUp, trend: "+9 active" },
    { label: "For Sale", value: sale, icon: CheckCircle2, trend: "+12 active" },
    { label: "New Leads", value: newLeads, icon: Users, trend: "Needs follow-up" },
    { label: "Featured Listings", value: featured, icon: Crown, trend: "Premium shelf" },
    { label: "Map Listed Properties", value: mapped, icon: MapPinned, trend: "Live pins" }
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Agency command center</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-charcoal/64">
            A polished property operations view for inventory, leads, map coverage and featured stock.
          </p>
        </div>
        <Link href="/admin/add-property" className="btn-primary self-start">
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add Property
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, index) => (
          <div key={card.label} className={`premium-card fade-up fade-up-delay-${Math.min(index, 3)} p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase text-charcoal/55">{card.label}</p>
                <AnimatedCount value={card.value} className="mt-3 block text-4xl font-black text-ink" />
                <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-ivory px-2.5 py-1 text-xs font-black text-ink">
                  <ArrowUpRight className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  {card.trend}
                </p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-gold shadow-subtle">
                <card.icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="premium-card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-ink">Leads this month</h2>
              <p className="mt-1 text-sm text-charcoal/58">Mock conversion trend for demo recording.</p>
            </div>
            <span className="rounded-full bg-ivory px-3 py-1 text-xs font-black text-ink">+24%</span>
          </div>
          <div className="mt-7 flex h-56 items-end gap-1 rounded-3xl bg-porcelain p-2 sm:gap-3 sm:p-5">
            {[42, 58, 46, 76, 62, 88, 71, 95].map((height, index) => (
              <div key={index} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <div className="w-full rounded-t-2xl bg-ink shadow-subtle" style={{ height: `${height}%` }} />
                <span className="text-[10px] font-bold text-charcoal/45">W{index + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="premium-card p-6">
          <h2 className="text-xl font-black text-ink">Rent vs Sale</h2>
          <p className="mt-1 text-sm text-charcoal/58">Inventory purpose split.</p>
          <div className="mt-8 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm font-black text-ink"><span>Rent</span><span>{rent}</span></div>
              <div className="h-4 rounded-full bg-ivory"><div className="h-4 rounded-full bg-ink" style={{ width: `${(rent / Math.max(properties.length, 1)) * 100}%` }} /></div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm font-black text-ink"><span>Sale</span><span>{sale}</span></div>
              <div className="h-4 rounded-full bg-ivory"><div className="h-4 rounded-full bg-gold" style={{ width: `${(sale / Math.max(properties.length, 1)) * 100}%` }} /></div>
            </div>
          </div>
          <div className="mt-8 rounded-3xl bg-ivory p-4 text-sm font-bold leading-6 text-charcoal/68">
            Map-listed inventory gives buyers location confidence before they make the first call.
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="premium-card p-6">
          <h2 className="text-xl font-black text-ink">Properties by type</h2>
          <div className="mt-6 grid gap-4">
            {typeCounts.map((item) => (
              <div key={item.type}>
                <div className="mb-2 flex justify-between text-sm font-bold text-charcoal/70"><span>{item.type}</span><span>{item.count}</span></div>
                <div className="h-3 rounded-full bg-ivory">
                  <div className="h-3 rounded-full bg-gold" style={{ width: `${(item.count / maxType) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="premium-card p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-black text-ink">Recent properties</h2>
            <Link href="/admin/properties" className="text-sm font-black text-gold hover:text-ink">Manage</Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4">
            {properties.slice(0, 5).map((property) => (
              <div key={property.id} className="flex items-center gap-4 rounded-2xl border border-mist bg-porcelain p-3 transition hover:border-gold hover:bg-white">
                <img src={property.image} alt={property.title} className="h-16 w-20 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-ink">{property.title}</p>
                  <p className="mt-1 text-xs font-semibold text-charcoal/60">{property.location}</p>
                </div>
                <p className="hidden text-sm font-black text-gold sm:block">{formatPrice(property.price)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

