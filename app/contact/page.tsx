import { PublicShell } from "@/components/PublicShell";
import { ContactClient } from "@/components/ContactClient";
export const metadata = {
  title: "Contact us",
  description:
    "Contact Bismillah Associates by phone, email or WhatsApp for properties across Karachi, Islamabad and Lahore, or find directions to our Scheme 33 head office in Karachi.",
};
export default function ContactPage() {
  return (
    <PublicShell>
      <ContactClient />
    </PublicShell>
  );
}
