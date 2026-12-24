import { Suspense } from "react";
import { PublicShell } from "@/components/PublicShell";
import { PropertiesClient } from "@/components/PropertiesClient";
export const metadata = {
  title: "Properties in Karachi, Islamabad & Lahore",
  description:
    "Explore demo properties across Karachi, Islamabad and Lahore by city, area, type and budget. View homes, commercial spaces and plots for rent and sale.",
};
export default function Page() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <p className="wrap block-space" role="status">
            Loading properties…
          </p>
        }
      >
        <PropertiesClient />
      </Suspense>
    </PublicShell>
  );
}
