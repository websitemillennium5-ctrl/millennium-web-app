import type { Metadata } from "next";
import Image from "next/image";
import { AdmissionForm } from "@/components/admission-form";
import { istDay } from "@/lib/format";
import { getCourse, site } from "@/lib/site";

// Shared by link only: nothing on the website points here, and search engines are asked not to list it.
export const metadata: Metadata = { title: "Admission Form", robots: { index: false, follow: false } };

/**
 * The admission form on its own: this page sits outside the (site) layout, so it has no header, footer, chat or
 * popups. Staff send the link to a student (it is on the admin Admissions page).
 */
export default async function AdmissionApplyPage({ searchParams }: PageProps<"/admissions/apply">) {
  // /admissions/apply?course=cabin-crew opens with that course chosen
  const { course } = await searchParams;
  const chosen = typeof course === "string" ? getCourse(course)?.title : undefined;

  return (
    <main className="flex-1 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <Image src="/images/logo.png" alt={site.name} width={900} height={174} priority className="h-9 w-auto" />
        <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">Admission form</h1>
        <div className="relative mt-6 rounded-[2rem] border border-line bg-white p-6 sm:p-10">
          <AdmissionForm today={istDay()} defaultCourse={chosen} />
        </div>
      </div>
    </main>
  );
}
