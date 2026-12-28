import { getServiceClient } from "@/lib/supabase/admin";
import type { Metadata } from "next";
import { BookingForm } from "./BookingForm";

export const metadata: Metadata = {
  title: "Book a Package | Aapnu Aanganu",
  description:
    "Book a Day or Evening package for a group outing near Padra, Vadodara.",
};

export default async function GroupBookingPage({
  searchParams,
}: {
  searchParams: Promise<{
    name?: string;
    phone?: string;
    date?: string;
    package?: string;
  }>;
}) {
  const { data } = await getServiceClient()
    .from("site_settings")
    .select("value")
    .eq("key", "booking")
    .maybeSingle();
  return (
    <main id="main-content" className="container max-w-3xl py-16">
      <h1 className="text-5xl md:text-6xl">Book a Package</h1>
      <p className="mt-4 max-w-prose">
        Choose a Day or Evening package, a date and your group size. We save the
        request first, then open WhatsApp so you can confirm with our team.
      </p>
      <div className="mt-10">
        <BookingForm
          prefill={await searchParams}
          rules={data?.value || { min_guests: 10, max_guests: 150 }}
        />
      </div>
    </main>
  );
}
