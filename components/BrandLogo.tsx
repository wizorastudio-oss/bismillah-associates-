import Image from "next/image";
import { agencyConfig } from "@/lib/agency-config";

type BrandLogoProps = {
  compact?: boolean;
  light?: boolean;
};

export function BrandLogo({ compact = false, light = false }: BrandLogoProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-gold/45 bg-white shadow-subtle">
        <Image
          src={agencyConfig.logoPath}
          alt={`${agencyConfig.name} BA logo`}
          width={48}
          height={48}
          className="h-11 w-11 rounded-full object-contain"
          priority
        />
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <p className={`truncate text-base font-bold ${light ? "text-white" : "text-ink"}`}>
            {agencyConfig.name}
          </p>
          <p className={`truncate text-xs ${light ? "text-white/75" : "text-charcoal/60"}`}>
            {agencyConfig.tagline}
          </p>
        </div>
      )}
    </div>
  );
}
