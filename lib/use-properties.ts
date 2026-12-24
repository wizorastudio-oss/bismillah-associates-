"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import seedProperties from "@/data/properties.json";
import type { Property } from "@/lib/types";

const STORAGE_KEY = "bismillah-associates-properties-v2";
const UPDATE_EVENT = "ba-properties-updated";
const initialProperties = seedProperties as Property[];

function readProperties() {
  if (typeof window === "undefined") return initialProperties;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Property[]) : initialProperties;
  } catch {
    return initialProperties;
  }
}

function writeProperties(properties: Property[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function useProperties() {
  const [properties, setProperties] = useState<Property[]>(initialProperties);

  useEffect(() => {
    setProperties(readProperties());

    const sync = () => setProperties(readProperties());
    window.addEventListener("storage", sync);
    window.addEventListener(UPDATE_EVENT, sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(UPDATE_EVENT, sync);
    };
  }, []);

  const persist = useCallback((next: Property[]) => {
    setProperties(next);
    writeProperties(next);
  }, []);

  const addProperty = useCallback(
    (property: Property) => {
      persist([property, ...readProperties()]);
    },
    [persist]
  );

  const updateProperty = useCallback(
    (property: Property) => {
      persist(readProperties().map((item) => (item.id === property.id ? property : item)));
    },
    [persist]
  );

  const deleteProperty = useCallback(
    (id: string) => {
      persist(readProperties().filter((property) => property.id !== id));
    },
    [persist]
  );

  const resetProperties = useCallback(() => {
    persist(initialProperties);
  }, [persist]);

  const featured = useMemo(() => properties.filter((property) => property.featured), [properties]);

  return {
    properties,
    featured,
    addProperty,
    updateProperty,
    deleteProperty,
    resetProperties
  };
}

export function getSeedProperties() {
  return initialProperties;
}
