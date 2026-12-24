import type { Property } from "./types";

export const preferences = {
  "Outdoor space": /balcony|terrace|lawn|garden|courtyard/i,
  Parking: /parking|car porch|garage/i,
  "Power backup": /generator|backup power|power backup/i,
  "Lift access": /\blift\b|elevator/i,
  Security: /security|secure (community|entrance)/i,
  "Near a park": /near park|park facing/i,
  "Meeting space": /conference|meeting room/i,
  "Main road": /main road/i,
  Balcony: /balcony/i,
  Terrace: /terrace/i,
  Lawn: /lawn/i,
  "Servant quarter": /servant (space|quarter)/i,
  Kitchen: /kitchen/i,
  Reception: /reception/i,
  "Covered parking": /covered parking/i,
};
export type Preference = keyof typeof preferences;
export const lifestyles: Preference[] = [
  "Outdoor space",
  "Parking",
  "Power backup",
  "Lift access",
  "Security",
  "Near a park",
  "Meeting space",
  "Main road",
];

export function fitsPreference(p: Property, key: string) {
  if (!Object.prototype.hasOwnProperty.call(preferences, key)) return false;
  return p.features.some((feature) =>
    preferences[key as Preference].test(feature),
  );
}

export const kinds = [
  "",
  "House",
  "Apartment",
  "Portion",
  "Office",
  "Plot",
  "Shop",
  "Residential",
  "Commercial",
] as const;
export const units = ["", "sq ft", "sq yd", "Marla", "Kanal"] as const;
export interface Brief {
  purpose: "Sale" | "Rent" | "";
  kind: (typeof kinds)[number];
  city: string;
  locality: string;
  bedrooms: number;
  bathrooms: number;
  minPrice: number;
  maxPrice: number;
  size: number;
  unit: (typeof units)[number];
  features: Preference[];
  other: string;
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function matchesBrief(p: Property, b: Brief) {
  if (p.soldOut || (b.purpose && p.purpose !== b.purpose)) return false;
  const where = normalize(p.location);
  if (
    !where.includes(normalize(b.city)) ||
    !where.includes(normalize(b.locality))
  )
    return false;
  if (b.kind === "Apartment") {
    if (!["Apartment", "Flat"].includes(p.type)) return false;
  } else if (b.kind === "Residential") {
    if (!["Apartment", "Flat", "Portion", "House"].includes(p.type))
      return false;
  } else if (b.kind === "Commercial") {
    if (!["Office", "Shop"].includes(p.type)) return false;
  } else if (b.kind && b.kind !== p.type) return false;
  if (
    (b.maxPrice && p.price > b.maxPrice) ||
    p.price < b.minPrice ||
    p.bedrooms < b.bedrooms ||
    p.bathrooms < b.bathrooms
  )
    return false;
  if (b.size) {
    const area = p.area.replace(/,/g, "").match(/^([\d.]+)\s*(.*)$/);
    if (
      !area ||
      Number(area[1]) !== b.size ||
      normalize(area[2]) !== normalize(b.unit)
    )
      return false;
  }
  if (
    b.other &&
    !normalize([p.title, p.description, ...p.features].join(" ")).includes(
      normalize(b.other),
    )
  )
    return false;
  return b.features.every((feature) => fitsPreference(p, feature));
}
