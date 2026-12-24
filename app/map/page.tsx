import { Suspense } from "react";
import { PublicShell } from "@/components/PublicShell";
import { PropertiesClient } from "@/components/PropertiesClient";
export const metadata = {
  title: "Map Search — Karachi, Islamabad & Lahore",
  description:
    "Explore demo properties across Karachi, Islamabad and Lahore on an interactive map by area, type and budget.",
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
        <PropertiesClient map />
      </Suspense>
    </PublicShell>
  );
}
