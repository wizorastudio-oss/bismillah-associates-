import { notFound } from "next/navigation";
import { AgencyHome } from "@/components/AgencyHome";
export const metadata = { robots: { index: false, follow: false } };
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ direction: "editorial" }, { direction: "spotlight" }];
}
export default function HomePreview({
  params,
}: {
  params: { direction: string };
}) {
  const { direction } = params;
  if (direction !== "editorial" && direction !== "spotlight") notFound();
  return <AgencyHome direction={direction} />;
}
