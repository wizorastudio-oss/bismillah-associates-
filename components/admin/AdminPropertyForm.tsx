"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImageIcon, MapPinned, Save } from "lucide-react";
import { agencyConfig } from "@/lib/agency-config";
import { createPropertyId, propertyTypes, purposes } from "@/lib/property-utils";
import { useProperties } from "@/lib/use-properties";
import type { Property, PropertyPurpose, PropertyType } from "@/lib/types";
import { CustomSelect } from "@/components/CustomSelect";

const LeafletPropertyMap = dynamic(
  () => import("@/components/LeafletPropertyMap").then((mod) => mod.LeafletPropertyMap),
  { ssr: false }
);

const fallbackImage = "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80";

const featureOptions = [
  "Covered parking",
  "Secure entrance",
  "Standby generator",
  "Balcony",
  "Reserved parking",
  "Main road frontage",
  "Servant quarter",
  "Modern kitchen",
  "Lift access",
  "Clear file",
  "Family building",
  "Backup power"
];

type PropertyFormState = {
  title: string;
  price: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  location: string;
  latitude: string;
  longitude: string;
  bedrooms: string;
  bathrooms: string;
  area: string;
  image: string;
  description: string;
  features: string[];
  whatsappNumber: string;
  featured: boolean;
  verified: boolean;
};

const initialForm: PropertyFormState = {
  title: "",
  price: "",
  purpose: "Rent",
  type: "Apartment",
  location: "",
  latitude: "",
  longitude: "",
  bedrooms: "",
  bathrooms: "",
  area: "",
  image: "",
  description: "",
  features: ["Secure entrance"],
  whatsappNumber: agencyConfig.whatsappDisplay,
  featured: false,
  verified: true
};

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="premium-card p-6">
      <h2 className="text-lg font-black text-ink">{title}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

export function AdminPropertyForm() {
  const router = useRouter();
  const { properties, addProperty, updateProperty } = useProperties();
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyFormState>(initialForm);
  const [showPreviewMap, setShowPreviewMap] = useState(false);
  const [toast, setToast] = useState("");

  const editingProperty = useMemo(
    () => (editId ? properties.find((property) => property.id === editId) : undefined),
    [editId, properties]
  );

  const lat = Number(form.latitude);
  const lng = Number(form.longitude);
  const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng) && form.latitude !== "" && form.longitude !== "";
  const image = form.image.trim() || fallbackImage;

  const previewProperty: Property | null = hasCoordinates
    ? {
        id: "preview-property",
        title: form.title || "Preview Property",
        price: Number(form.price || 0),
        purpose: form.purpose,
        type: form.type,
        location: form.location || "Selected location",
        latitude: lat,
        longitude: lng,
        bedrooms: Number(form.bedrooms || 0),
        bathrooms: Number(form.bathrooms || 0),
        area: form.area || "Area",
        image,
        gallery: [image],
        description: form.description || "Preview listing location before publishing.",
        features: form.features,
        featured: form.featured,
        verified: form.verified
      }
    : null;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEditId(params.get("edit"));
  }, []);

  useEffect(() => {
    if (!editingProperty) return;

    setForm({
      title: editingProperty.title,
      price: String(editingProperty.price),
      purpose: editingProperty.purpose,
      type: editingProperty.type,
      location: editingProperty.location,
      latitude: String(editingProperty.latitude),
      longitude: String(editingProperty.longitude),
      bedrooms: String(editingProperty.bedrooms),
      bathrooms: String(editingProperty.bathrooms),
      area: editingProperty.area,
      image: editingProperty.image,
      description: editingProperty.description,
      features: editingProperty.features,
      whatsappNumber: editingProperty.whatsappNumber || agencyConfig.whatsappDisplay,
      featured: editingProperty.featured,
      verified: editingProperty.verified
    });
    setShowPreviewMap(true);
  }, [editingProperty]);

  function updateField<K extends keyof PropertyFormState>(key: K, value: PropertyFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleFeature(feature: string) {
    setForm((current) => ({
      ...current,
      features: current.features.includes(feature)
        ? current.features.filter((item) => item !== feature)
        : [...current.features, feature]
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const property: Property = {
      ...editingProperty,
      id: editId || createPropertyId(form.title),
      title: form.title.trim(),
      price: Number(form.price),
      purpose: form.purpose,
      type: form.type,
      location: form.location.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      bedrooms: Number(form.bedrooms || 0),
      bathrooms: Number(form.bathrooms || 0),
      area: form.area.trim(),
      image,
      gallery: [image, ...(editingProperty?.gallery ?? []).filter(
        (photo) => photo !== editingProperty?.image && photo !== image
      )],
      description: form.description.trim(),
      features: form.features,
      whatsappNumber: form.whatsappNumber.trim(),
      featured: form.featured,
      verified: form.verified
    };

    if (editId) updateProperty(property);
    else addProperty(property);

    setToast(editId ? "Property updated successfully and visible on map." : "Property added successfully and visible on map.");
    window.setTimeout(() => router.push("/admin/properties"), 850);
  }

  return (
    <div>
      {toast && (
        <div className="fixed right-5 top-24 z-50 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-5 py-4 text-sm font-black text-emerald-700 shadow-premium">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          {toast}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{editId ? "Edit property" : "Add property"}</p>
          <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">{editId ? "Update listing" : "Create a mapped listing"}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-charcoal/64">
            Publish a complete listing with media, coordinates, features and WhatsApp contact details.
          </p>
        </div>
        <button form="property-form" type="submit" className="btn-primary self-start">
          <Save className="h-4 w-4" aria-hidden="true" />
          {editId ? "Update Property" : "Add Property"}
        </button>
      </div>

      <form id="property-form" onSubmit={handleSubmit} className="mt-8 grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="grid gap-6">
          <SectionCard title="1. Basic Details">
            <label className="md:col-span-2">
              <span className="label">Property title</span>
              <input required className="field mt-2" value={form.title} onChange={(event) => updateField("title", event.target.value)} />
            </label>
            <label>
              <span className="label">Bedrooms</span>
              <input inputMode="numeric" className="field mt-2" value={form.bedrooms} onChange={(event) => updateField("bedrooms", event.target.value)} />
            </label>
            <label>
              <span className="label">Bathrooms</span>
              <input inputMode="numeric" className="field mt-2" value={form.bathrooms} onChange={(event) => updateField("bathrooms", event.target.value)} />
            </label>
            <label>
              <span className="label">Area</span>
              <input required className="field mt-2" placeholder="1,250 sq ft" value={form.area} onChange={(event) => updateField("area", event.target.value)} />
            </label>
            <div>
              <span className="label block">Type</span>
              <CustomSelect
                variant="admin"
                className="mt-2"
                value={form.type}
                onChange={(next) => updateField("type", next as PropertyType)}
                ariaLabel="Property type"
                options={propertyTypes.map((item) => ({ value: item, label: item }))}
              />
            </div>
            <label className="md:col-span-2">
              <span className="label">Description</span>
              <textarea required rows={5} className="field mt-2 resize-none" value={form.description} onChange={(event) => updateField("description", event.target.value)} />
            </label>
          </SectionCard>

          <SectionCard title="2. Pricing & Purpose">
            <label>
              <span className="label">Price</span>
              <input required inputMode="numeric" className="field mt-2" value={form.price} onChange={(event) => updateField("price", event.target.value)} />
            </label>
            <div>
              <span className="label block">Purpose</span>
              <CustomSelect
                variant="admin"
                className="mt-2"
                value={form.purpose}
                onChange={(next) => updateField("purpose", next as PropertyPurpose)}
                ariaLabel="Purpose"
                options={purposes.map((item) => ({ value: item, label: item }))}
              />
            </div>
          </SectionCard>

          <SectionCard title="3. Location & Map">
            <label className="md:col-span-2">
              <span className="label">Location</span>
              <input required className="field mt-2" value={form.location} onChange={(event) => updateField("location", event.target.value)} />
            </label>
            <label>
              <span className="label">Latitude</span>
              <input required inputMode="decimal" className="field mt-2" value={form.latitude} onChange={(event) => updateField("latitude", event.target.value)} />
            </label>
            <label>
              <span className="label">Longitude</span>
              <input required inputMode="decimal" className="field mt-2" value={form.longitude} onChange={(event) => updateField("longitude", event.target.value)} />
            </label>
            <div className="md:col-span-2">
              <button type="button" className="btn-secondary" onClick={() => setShowPreviewMap(true)} disabled={!hasCoordinates}>
                <MapPinned className="h-4 w-4" aria-hidden="true" />
                Preview on Map
              </button>
              <div className="mt-4 rounded-[24px] border border-mist bg-porcelain p-2 shadow-subtle">
                {showPreviewMap && previewProperty ? (
                  <LeafletPropertyMap properties={[previewProperty]} showOffice={false} className="h-72" zoom={14} preview />
                ) : (
                  <div className="grid h-72 place-items-center rounded-[20px] bg-white text-center text-sm font-bold text-charcoal/55">
                    Enter latitude and longitude, then preview the map marker.
                  </div>
                )}
              </div>
            </div>
          </SectionCard>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <section className="premium-card p-6">
            <h2 className="text-lg font-black text-ink">4. Media</h2>
            <label className="mt-5 block">
              <span className="label">Image URL</span>
              <input className="field mt-2" value={form.image} onChange={(event) => updateField("image", event.target.value)} />
            </label>
            <div className="mt-4 overflow-hidden rounded-3xl border border-mist bg-ivory">
              {image ? <img src={image} alt="Property preview" className="h-52 w-full object-cover" /> : <div className="grid h-52 place-items-center"><ImageIcon className="h-8 w-8 text-gold" /></div>}
            </div>
          </section>

          <section className="premium-card p-6">
            <h2 className="text-lg font-black text-ink">5. Features</h2>
            <div className="mt-4 grid gap-3">
              {featureOptions.map((feature) => (
                <label key={feature} className="flex items-center justify-between gap-3 rounded-2xl border border-mist bg-porcelain px-3 py-3 text-sm font-bold text-ink">
                  {feature}
                  <input type="checkbox" className="h-4 w-4 accent-gold" checked={form.features.includes(feature)} onChange={() => toggleFeature(feature)} />
                </label>
              ))}
            </div>
          </section>

          <section className="premium-card p-6">
            <h2 className="text-lg font-black text-ink">6. Contact / WhatsApp</h2>
            <label className="mt-5 block">
              <span className="label">WhatsApp number</span>
              <input className="field mt-2" value={form.whatsappNumber} onChange={(event) => updateField("whatsappNumber", event.target.value)} />
            </label>
          </section>

          <section className="premium-card p-6">
            <h2 className="text-lg font-black text-ink">7. Publish Settings</h2>
            <div className="mt-4 grid gap-3">
              <label className="flex items-center justify-between rounded-2xl border border-mist bg-porcelain px-3 py-3 text-sm font-bold text-ink">
                Featured toggle
                <input type="checkbox" className="h-4 w-4 accent-gold" checked={form.featured} onChange={(event) => updateField("featured", event.target.checked)} />
              </label>
              <label className="flex items-center justify-between rounded-2xl border border-mist bg-porcelain px-3 py-3 text-sm font-bold text-ink">
                Verified toggle
                <input type="checkbox" className="h-4 w-4 accent-gold" checked={form.verified} onChange={(event) => updateField("verified", event.target.checked)} />
              </label>
            </div>
            <button type="submit" className="btn-primary mt-6 w-full">
              <Save className="h-4 w-4" aria-hidden="true" />
              {editId ? "Update Property" : "Add Property"}
            </button>
          </section>
        </aside>
      </form>
    </div>
  );
}
