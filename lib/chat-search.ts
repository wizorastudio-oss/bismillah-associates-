import type { Brief } from "./match";

type Field = "purpose" | "city" | "kind" | "budget" | "bedrooms";
type Step = Field | "review" | "edit" | "results";
export type Search = { brief: Brief; skipped: Field[]; step: Step };
const blank: Brief = {
  purpose: "",
  kind: "",
  city: "",
  locality: "",
  bedrooms: 0,
  bathrooms: 0,
  minPrice: 0,
  maxPrice: 0,
  size: 0,
  unit: "",
  features: [],
  other: "",
};

export function nextSearch(
  brief: Brief = blank,
  skipped: Field[] = [],
): Search {
  const missing: Field[] = [];
  if (!brief.purpose) missing.push("purpose");
  if (!brief.city) missing.push("city");
  if (!brief.kind) missing.push("kind");
  if (!brief.maxPrice && !brief.minPrice) missing.push("budget");
  if (
    ["Residential", "House", "Apartment", "Portion"].includes(brief.kind) &&
    !brief.bedrooms
  )
    missing.push("bedrooms");
  return {
    brief,
    skipped,
    step: missing.find((field) => !skipped.includes(field)) ?? "review",
  };
}

const types: Record<string, Brief["kind"]> = {
  Flat: "Apartment",
  House: "House",
  Portion: "Portion",
  Plot: "Plot",
  Office: "Office",
  Shop: "Shop",
};
const cities = ["Karachi", "Lahore", "Islamabad"];
const edits: Record<string, Field> = {
  "Buy / Rent": "purpose",
  City: "city",
  "Property type": "kind",
  Budget: "budget",
  Bedrooms: "bedrooms",
};
export function promptFor({ step, brief }: Search) {
  switch (step) {
    case "purpose":
      return {
        text: "Aap property khareedna chahte hain ya rent par lena chahte hain?",
        options: ["Buy", "Rent"],
      };
    case "city":
      return { text: "Kis shehar mein dekhna chahenge?", options: cities };
    case "kind":
      return {
        text: "Aap kis tarah ki property dhoond rahe hain?",
        options: Object.keys(types),
      };
    case "budget":
      return brief.purpose === "Rent"
        ? {
            text: "Har mahine kitna kiraya dena chahenge?",
            options: ["1 lakh", "2 lakh", "3 lakh", "5 lakh"],
          }
        : {
            text: "Aapka maximum budget kitna hai? Apni raqam bhi likh sakte hain.",
            options: ["1 crore", "2 crore", "3 crore", "5 crore"],
          };
    case "bedrooms":
      return {
        text: "Kam se kam kitne bedrooms chahiye?",
        options: ["1 bed", "2 beds", "3 beds", "4 beds"],
      };
    case "review":
      return {
        text: "In details ke mutabiq properties dikhaun?",
        options: ["Haan, dikha dein", "Details badlein"],
      };
    case "edit":
      return {
        text: "Kya badalna chahenge? Nayi detail seedha likh bhi sakte hain.",
        options: Object.keys(edits).filter(
          (label) =>
            edits[label] !== "bedrooms" ||
            ["Residential", "House", "Apartment", "Portion"].includes(
              brief.kind,
            ),
        ),
      };
    case "results":
      return { text: "", options: [] };
  }
}

export function isNewSearch(text: string) {
  return /^(?:(?:bhai|mujhe|mujhy|ek|koi|i need|i want|a)\s+)*(?:prope?r+t+r?y|propert+y|proprty|propety|properties|real estate|nayi search|new search|start over|nayi property)(?:\s+(?:chahiye|chahye|chaiye|chahiye hai|dekhni hai|dikhao|search))?[!.?\s]*$/i.test(
    text,
  );
}

// Only exact short answers are handled locally. Let Groq interpret compound requests.
export function answerSearch(
  text: string,
  active?: Search,
): Search | undefined {
  const value = text
    .toLowerCase()
    .replace(/[.?!]+$/, "")
    .trim();
  const { brief, step, skipped } = active ?? nextSearch();
  const change = (patch: Partial<Brief>) =>
    nextSearch({ ...brief, ...patch }, skipped);
  if (
    active &&
    (step === "review" || step === "results") &&
    /^(details badlein|change|edit|no|nahi|nhi|nahin|nope)$/.test(value)
  )
    return { ...active, step: "edit" };
  if (active && step === "edit") {
    const label = Object.keys(edits).find((key) => key.toLowerCase() === value);
    if (label) return { ...active, step: edits[label] };
  }
  if (
    active &&
    /^(?:show matches|show results|abhi dikha dein|dikhao|dikha do|dikha dein|properties dikhao)$/.test(
      value,
    )
  )
    return { ...active, step: "results" };
  if (
    active &&
    step === "review" &&
    /^(?:haan, dikha dein|haan|han|hanji|haan ji|jee|ji|yes|ok|okay|theek hai|bilkul|sure|yep|show me)$/.test(
      value,
    )
  )
    return { ...active, step: "results" };
  if (
    active &&
    step !== "edit" &&
    step !== "review" &&
    step !== "results" &&
    /^(?:skip|any|koi bhi|pata nahi|kuch bhi|flexible|no preference|no limit|any budget)$/.test(
      value,
    )
  ) {
    const clear: Record<Field, Partial<Brief>> = {
      purpose: { purpose: "" },
      city: { city: "", locality: "" },
      kind: { kind: "" },
      bedrooms: { bedrooms: 0 },
      budget: { minPrice: 0, maxPrice: 0 },
    };
    return nextSearch({ ...brief, ...clear[step] }, [...skipped, step]);
  }

  const purpose =
    /^(buy|sale|khareedna|kharidna|buy a property|khareedni hai)$/.test(value)
      ? "Sale"
      : /^(rent|rental|kiraya|kiraye par|rent par|find a rental)$/.test(value)
        ? "Rent"
        : "";
  if (purpose) {
    if (brief.purpose && brief.purpose !== purpose)
      return nextSearch(
        { ...brief, purpose, minPrice: 0, maxPrice: 0 },
        skipped.filter((key) => key !== "budget"),
      );
    return change({ purpose });
  }
  const city = cities.find((name) => name.toLowerCase() === value);
  if (city)
    return change({
      city,
      locality: city === brief.city ? brief.locality : "",
    });
  const type = Object.keys(types).find((name) => name.toLowerCase() === value);
  const kind = type
    ? types[type]
    : value === "apartment"
      ? "Apartment"
      : value === "ghar"
        ? "Residential"
        : "";
  if (kind)
    return change({
      kind,
      ...(["Office", "Shop", "Plot"].includes(kind)
        ? { bedrooms: 0, bathrooms: 0 }
        : {}),
    });
  const beds = value.match(/^([1-9])\s*(?:beds?|bedrooms?|bhk)$/);
  if (beds || (step === "bedrooms" && /^[1-9]$/.test(value)))
    return change({ bedrooms: Number(value[0]) });
  const price = value
    .replace(/,/g, "")
    .match(/^(?:pkr\s*)?(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac|k)?(?:\s+tak)?$/);
  if (price && (price[2] || (step === "budget" && Number(price[1]) >= 1000))) {
    const scale: Record<string, number> = {
      crore: 1e7,
      cr: 1e7,
      lakh: 1e5,
      lac: 1e5,
      k: 1e3,
    };
    const maxPrice = Number(price[1]) * (scale[price[2]] ?? 1);
    if (maxPrice > 0 && Number.isSafeInteger(maxPrice))
      return change({ minPrice: 0, maxPrice });
  }
}
