import { fitsPreference } from "./match";
import { agencyConfig } from "@/lib/agency-config";
import type { LeadStatus, Property, PropertyFilters } from "@/lib/types";

export const propertyTypes = [
  "Apartment",
  "House",
  "Shop",
  "Office",
  "Plot",
  "Portion",
  "Flat",
];
export const corePropertyTypes = [
  "Apartment",
  "House",
  "Shop",
  "Office",
  "Plot",
];
export const purposes = ["Rent", "Sale"];
export const availabilityOptions = ["Available", "Sold Out"];

export function formatPrice(price: number) {
  if (price >= 10000000) {
    const crore = price / 10000000;
    return `PKR ${stripTrailingZero(crore)} Crore`;
  }

  if (price >= 100000) {
    const lac = price / 100000;
    return `PKR ${stripTrailingZero(lac)} Lac`;
  }

  return `PKR ${price.toLocaleString("en-PK")}`;
}

export function stripTrailingZero(value: number) {
  return value.toFixed(value % 1 === 0 ? 0 : 2).replace(/\.0+$/, "");
}

export function propertyInquiryMessage(
  property: Pick<Property, "id" | "title" | "location">,
  origin: string,
) {
  return `Hello ${agencyConfig.name}, I am interested in ${property.title} located in ${property.location}. Please share more details. ${origin}/properties/${property.id}`;
}

export function requirementMessage() {
  return `Hello ${agencyConfig.name}, I am looking for a property in Karachi, Islamabad or Lahore. Please help me with suitable rent or sale options.`;
}

export function parseArea(area: string) {
  const match = area.replace(/,/g, "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export function filterProperties(
  properties: Property[],
  filters: PropertyFilters,
) {
  return properties.filter((property) => {
    const keyword = filters.keyword?.trim().toLowerCase();
    const location = filters.location?.trim().toLowerCase();
    const minPrice = Number(filters.minPrice || 0);
    const maxPrice = Number(filters.maxPrice || 0);
    const bedroomCount = Number(filters.bedrooms || 0);
    const bathroomCount = Number(filters.bathrooms || 0);
    const minArea = Number(filters.area || 0);
    const isSoldOut = property.soldOut === true;

    const searchable =
      `${property.title} ${property.location} ${property.type} ${property.description} ${property.features.join(" ")}`.toLowerCase();

    if (filters.lifestyle && !fitsPreference(property,filters.lifestyle)) return false;
    if (filters.amenity && !property.features.includes(filters.amenity))
      return false;
    if (keyword && !searchable.includes(keyword)) return false;
    if (location && !property.location.toLowerCase().includes(location))
      return false;
    if (
      filters.purpose &&
      filters.purpose !== "Any" &&
      property.purpose !== filters.purpose
    )
      return false;
    if (
      filters.type &&
      filters.type !== "Any" &&
      property.type !== filters.type
    )
      return false;
    if (filters.availability === "Available" && isSoldOut) return false;
    if (filters.availability === "Sold Out" && !isSoldOut) return false;
    if (minPrice && property.price < minPrice) return false;
    if (maxPrice && property.price > maxPrice) return false;
    if (bedroomCount && property.bedrooms < bedroomCount) return false;
    if (bathroomCount && property.bathrooms < bathroomCount) return false;
    if (minArea && parseArea(property.area) < minArea) return false;
    if (filters.featuredOnly && !property.featured) return false;

    return true;
  });
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function createPropertyId(title: string) {
  return `${slugify(title || "property")}-${Date.now().toString(36)}`;
}

export function statusClass(status: LeadStatus) {
  if (status === "Closed")
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "Contacted")
    return "bg-amber-50 text-amber-700 ring-amber-200";
  return "bg-blue-50 text-blue-700 ring-blue-200";
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
