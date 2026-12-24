"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Phone, Save, Upload } from "lucide-react";
import { agencyConfig } from "@/lib/agency-config";

const STORAGE_KEY = "bismillah-associates-settings";

type SettingsState = {
  name: string;
  tagline: string;
  whatsappDisplay: string;
  whatsappLinkNumber: string;
  email: string;
  address: string;
};

const initialSettings: SettingsState = {
  name: agencyConfig.name,
  tagline: agencyConfig.tagline,
  whatsappDisplay: agencyConfig.whatsappDisplay,
  whatsappLinkNumber: agencyConfig.whatsappLinkNumber,
  email: agencyConfig.email,
  address: agencyConfig.address
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(initialSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const savedSettings = window.localStorage.getItem(STORAGE_KEY);
      if (savedSettings) setSettings({ ...initialSettings, ...JSON.parse(savedSettings) });
    } catch {
      setSettings(initialSettings);
    }
  }, []);

  function updateField<K extends keyof SettingsState>(key: K, value: SettingsState[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Settings</p>
          <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">Agency configuration</h1>
          <p className="mt-3 text-sm font-semibold text-charcoal/58">Defaults come from the central config and demo overrides are saved in localStorage.</p>
        </div>
        {saved && <span className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-black text-emerald-700 shadow-subtle">Settings saved</span>}
      </div>

      <form onSubmit={saveSettings} className="mt-8 grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="premium-card p-6">
          <h2 className="text-lg font-black text-ink">Contact details</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label>
              <span className="label">Agency name</span>
              <input className="field mt-2" value={settings.name} onChange={(event) => updateField("name", event.target.value)} />
            </label>
            <label>
              <span className="label">Tagline</span>
              <input className="field mt-2" value={settings.tagline} onChange={(event) => updateField("tagline", event.target.value)} />
            </label>
            <label>
              <span className="label">WhatsApp number</span>
              <div className="relative mt-2">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
                <input className="field pl-11" value={settings.whatsappDisplay} onChange={(event) => updateField("whatsappDisplay", event.target.value)} />
              </div>
            </label>
            <label>
              <span className="label">WhatsApp link number</span>
              <input className="field mt-2" value={settings.whatsappLinkNumber} onChange={(event) => updateField("whatsappLinkNumber", event.target.value)} />
            </label>
            <label className="md:col-span-2">
              <span className="label">Email</span>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
                <input className="field pl-11" value={settings.email} onChange={(event) => updateField("email", event.target.value)} />
              </div>
            </label>
            <label className="md:col-span-2">
              <span className="label">Address</span>
              <div className="relative mt-2">
                <MapPin className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-gold" aria-hidden="true" />
                <textarea rows={4} className="field resize-none pl-11" value={settings.address} onChange={(event) => updateField("address", event.target.value)} />
              </div>
            </label>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="premium-card p-6">
            <h2 className="text-lg font-black text-ink">Logo upload placeholder</h2>
            <div className="mt-5 grid h-56 place-items-center rounded-3xl border border-dashed border-gold/45 bg-ivory text-center">
              <div>
                <Upload className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
                <p className="mt-3 text-sm font-black text-ink">Upload PNG/SVG later</p>
                <p className="mt-1 text-xs font-semibold text-charcoal/55">Current logo path: {agencyConfig.logoPath}</p>
              </div>
            </div>
          </div>
          <div className="premium-card p-6">
            <h2 className="text-lg font-black text-ink">Publish settings</h2>
            <p className="mt-3 text-sm leading-6 text-charcoal/64">In a backend version, this panel would write to Supabase and update every public contact surface instantly.</p>
            <button type="submit" className="btn-primary mt-6 w-full">
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Settings
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
