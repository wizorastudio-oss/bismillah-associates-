"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, Home, LayoutDashboard, ListChecks, MapPin, Menu, PlusCircle, Search, Settings, TableProperties, UserRound, X } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/properties", label: "Properties", icon: TableProperties },
  { href: "/admin/add-property", label: "Add Property", icon: PlusCircle },
  { href: "/admin/leads", label: "Leads", icon: ListChecks },
  { href: "/admin/settings", label: "Settings", icon: Settings }
];

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="grid gap-2">
      {navItems.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
              active
                ? "bg-white text-ink shadow-subtle ring-1 ring-gold/20"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <item.icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-porcelain text-charcoal">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[19rem] border-r border-white/10 bg-ink p-5 text-white shadow-[20px_0_70px_rgba(11,31,51,0.18)] lg:block">
        <Link href="/" className="block rounded-3xl border border-white/10 bg-white/5 p-4">
          <BrandLogo light />
        </Link>
        <div className="mt-8">
          <AdminNav />
        </div>
        <div className="absolute bottom-5 left-5 right-5 rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs font-black uppercase text-gold">Property OS Demo</p>
          <p className="mt-2 text-sm leading-6 text-white/68">Local inventory changes sync with public listings, map pins and live dashboard counts.</p>
          <Link href="/map" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gold px-4 py-2.5 text-sm font-black text-ink">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            View Live Map
          </Link>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink/45 lg:hidden" role="dialog" aria-modal="true">
          <div className="flex h-full w-[86vw] max-w-sm flex-col bg-ink p-5 text-white shadow-premium">
            <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 p-4">
              <BrandLogo compact light />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-2xl border border-white/15 bg-white/10"
                aria-label="Close admin menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6">
              <AdminNav onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-[19rem]">
        <header className="sticky top-0 z-30 border-b border-mist/80 bg-porcelain/90 backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-mist bg-white text-ink shadow-subtle lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Open admin menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="hidden lg:block">
                <p className="text-sm font-black text-ink">Bismillah Associates Admin</p>
                <p className="text-xs font-semibold text-charcoal/58">Online showroom and inventory management</p>
              </div>
              <Link href="/" className="lg:hidden">
                <BrandLogo compact />
              </Link>
            </div>

            <div className="hidden min-w-[320px] max-w-md flex-1 items-center gap-3 rounded-2xl border border-mist bg-white px-4 py-3 shadow-subtle md:flex">
              <Search className="h-4 w-4 text-gold" aria-hidden="true" />
              <input className="w-full bg-transparent text-sm font-semibold text-ink outline-none" placeholder="Search property, lead, location" />
            </div>

            <div className="flex items-center gap-2">
              <Link href="/" className="hidden h-11 items-center gap-2 rounded-2xl border border-mist bg-white px-3 text-sm font-bold text-ink shadow-subtle sm:inline-flex">
                <Home className="h-4 w-4 text-gold" aria-hidden="true" />
                Public Site
              </Link>
              <Link href="/properties" className="hidden h-11 items-center gap-2 rounded-2xl border border-mist bg-white px-3 text-sm font-bold text-ink shadow-subtle xl:inline-flex">
                <BarChart3 className="h-4 w-4 text-gold" aria-hidden="true" />
                Listings
              </Link>
              <button type="button" className="relative grid h-11 w-11 place-items-center rounded-2xl border border-mist bg-white text-ink shadow-subtle" aria-label="Notifications">
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-white" />
              </button>
              <div className="hidden items-center gap-3 rounded-2xl border border-mist bg-white px-3 py-2 shadow-subtle sm:flex">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-white">
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-black text-ink">Admin</p>
                  <p className="text-[11px] font-semibold text-charcoal/55">Property Manager</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

