"use client";
import { useState } from "react";
import images from "@/data/photos.json";

export function Photo({
  src,
  alt,
  sizes = "(max-width: 650px) 100vw, 34vw",
  priority = false,
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [broken, setBroken] = useState("");
  const key = src?.match(
    /^https:\/\/images\.unsplash\.com\/(photo-[\w-]+)/,
  )?.[1] as keyof typeof images;
  const dims = images[key];
  if (!src || broken === src)
    return <span className="no-photo">Photo unavailable</span>;
  return (
    <img
      width={dims?.[0] || 1200}
      height={dims?.[1] || 800}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      sizes={sizes}
      src={dims ? "/photos/" + key + ".webp" : src}
      srcSet={
        dims
          ? "/photos/s-" +
            key +
            ".webp 600w, /photos/" +
            key +
            ".webp " +
            dims[0] +
            "w"
          : undefined
      }
      onError={() => setBroken(src)}
    />
  );
}
