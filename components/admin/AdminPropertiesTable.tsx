"use client";

import Link from "next/link";
import { Edit3, Eye, Filter, PlusCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useProperties } from "@/lib/use-properties";
import { formatPrice, propertyTypes, purposes } from "@/lib/property-utils";
import { CustomSelect } from "@/components/CustomSelect";

export function AdminPropertiesTable() {
  const { properties, deleteProperty, resetProperties } = useProperties();
  const [query, setQuery] = useState("");
  const [purpose, setPurpose] = useState("");
  const [type, setType] = useState("");

  const filtered = useMemo(() => {
    return properties.filter((property) => {
      const search = `${property.title} ${property.location} ${property.type}`.toLowerCase();
      if (query && !search.includes(query.toLowerCase())) return false;
      if (purpose && property.purpose !== purpose) return false;
      if (type && property.type !== type) return false;
      return true;
    });
  }, [properties, purpose, query, type]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Properties</p>
          <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Manage listings</h1>
          <p className="mt-3 text-sm font-semibold text-charcoal/58">Search, filter and manage inventory connected to the live public map.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={resetProperties}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Demo Data
          </button>
          <Link href="/admin/add-property" className="btn-primary">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add Property
          </Link>
        </div>
      </div>

      <div className="premium-card mt-8 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_220px_auto]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
            <input className="field pl-11" placeholder="Search title, location, type" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <CustomSelect
            variant="admin"
            value={purpose}
            onChange={setPurpose}
            ariaLabel="Filter by purpose"
            options={[
              { value: "", label: "All purposes" },
              ...purposes.map((item) => ({ value: item, label: item })),
            ]}
          />
          <CustomSelect
            variant="admin"
            value={type}
            onChange={setType}
            ariaLabel="Filter by property type"
            options={[
              { value: "", label: "All types" },
              ...propertyTypes.map((item) => ({ value: item, label: item })),
            ]}
          />
          <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-mist bg-ivory px-4 py-3 text-sm font-black text-ink">
            <Filter className="h-4 w-4 text-gold" aria-hidden="true" />
            {filtered.length} shown
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[24px] border border-mist bg-white shadow-subtle">
        <div className="overflow-x-auto">
          <table className="min-w-[1080px] w-full text-left text-sm">
            <thead className="bg-ivory text-xs uppercase text-charcoal/58">
              <tr>
                <th className="px-5 py-4">Image</th>
                <th className="px-5 py-4">Title</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {filtered.map((property) => (
                <tr key={property.id} className="align-middle transition hover:bg-porcelain/70">
                  <td className="px-5 py-4">
                    <img src={property.image} alt={property.title} className="h-16 w-24 rounded-2xl object-cover shadow-subtle" />
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-black text-ink">{property.title}</p>
                    <p className="mt-1 text-xs font-semibold text-charcoal/58">{property.type} • {property.area}</p>
                  </td>
                  <td className="px-5 py-4 font-black text-gold">{formatPrice(property.price)}</td>
                  <td className="px-5 py-4 text-charcoal/65">{property.location}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-black text-white">For {property.purpose}</span>
                      {property.featured && <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-black text-ink">Featured</span>}
                      {property.verified && <span className="rounded-full bg-ivory px-2.5 py-1 text-xs font-black text-ink ring-1 ring-gold/20">Verified</span>}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link href="/map" className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-mist bg-white text-ink transition hover:border-gold hover:bg-ivory" aria-label="View on map">
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link href={`/admin/add-property?edit=${property.id}`} className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-mist bg-white text-ink transition hover:border-gold hover:bg-ivory" aria-label={`Edit ${property.title}`}>
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button type="button" onClick={() => deleteProperty(property.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-mist bg-white text-rose-700 transition hover:border-rose-200 hover:bg-rose-50" aria-label={`Delete ${property.title}`}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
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
