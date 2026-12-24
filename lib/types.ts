export type PropertyPurpose = "Rent" | "Sale";
export type PropertyType =
  "Apartment" | "House" | "Shop" | "Office" | "Plot" | "Portion" | "Flat";
export type LeadStatus = "New" | "Contacted" | "Closed";

export type Property = {
  id: string;
  title: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  price: number;
  location: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  area: string;
  image: string;
  gallery?: string[];
  description: string;
  features: string[];
  featured: boolean;
  verified: boolean;
  whatsappNumber?: string;
  soldOut?: boolean;
};

export type PropertyFilters = {
  keyword?: string;
  location?: string;
  purpose?: string;
  type?: string;
  minPrice?: string;
  maxPrice?: string;
  bedrooms?: string;
  bathrooms?: string;
  area?: string;
  featuredOnly?: boolean;
  availability?: string;
  amenity?: string;
  lifestyle?: string;
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  propertyTitle: string;
  message: string;
  date: string;
  status: LeadStatus;
};
