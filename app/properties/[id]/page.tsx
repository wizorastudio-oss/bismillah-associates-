import { PublicShell } from "@/components/PublicShell";
import { PropertyDetailClient } from "@/components/PropertyDetailClient";
import properties from "@/data/properties.json";
type Props = { params: { id: string } };
export function generateMetadata({ params }: Props) {
  const p = properties.find((p) => p.id === params.id);
  return {
    title: p?.title || "Property details",
    description: p
      ? "Demo listing · " +
        p.type +
        " for " +
        p.purpose +
        " · " +
        p.area +
        " in " +
        p.location +
        ". View photos, features and enquiry options."
      : undefined,
  };
}
export default function PropertyDetailPage({ params }: Props) {
  return (
    <PublicShell>
      <PropertyDetailClient id={params.id} />
    </PublicShell>
  );
}
