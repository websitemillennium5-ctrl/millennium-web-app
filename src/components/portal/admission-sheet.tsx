import Image from "next/image";
import { declaration, educationLevels, formatAadhaar, formNumber, genderLabel, type Admission } from "@/lib/admissions";
import { formatDate } from "@/lib/format";
import { documents, site } from "@/lib/site";

/** A labelled line of the form. With no value it prints as an empty line to fill in by hand. */
function Cell({ label, value, className = "" }: { label: string; value?: React.ReactNode; className?: string }) {
  return (
    <div className={`border-b border-line pb-[3px] ${className}`}>
      <p className="text-[8.5px] leading-[1.3] font-semibold tracking-[0.08em] text-muted uppercase">{label}</p>
      <p className="min-h-[18px] text-[12.5px] leading-[18px] font-medium break-words">{value || "\u00a0"}</p>
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-[14px] mb-[8px] bg-mist px-[8px] py-[3px] text-[10px] font-bold tracking-[0.12em] uppercase">{children}</h2>;
}

function SignatureBox({ label, note }: { label: string; note?: string }) {
  return (
    <div>
      <div className="h-[58px] border-b border-ink" />
      <p className="mt-[4px] text-[11px] font-semibold">{label}</p>
      {note && <p className="text-[9.5px] text-muted">{note}</p>}
    </div>
  );
}

/**
 * The admission form as one A4 sheet, for the student's file: everything they submitted online, then blank
 * places for the student's and the academy's signatures and a box the front office fills in by hand.
 * Sizes are in px so the sheet prints the same whatever the portal's type scale is. See globals.css for the
 * print rules that hide the portal around it.
 */
export function AdmissionSheet({ admission: a }: { admission: Admission }) {
  const cityLine = [a.city, a.state].filter(Boolean).join(", ");
  return (
    <article className="admission-sheet mx-auto max-w-[210mm] rounded-lg border border-line px-[10mm] py-[9mm] text-[12px] leading-normal shadow-sm">
      <header className="flex items-end justify-between gap-6 border-b-2 border-ink pb-[10px]">
        <Image src="/images/logo.png" alt={site.name} width={900} height={174} priority className="h-[42px] w-auto" />
        <p className="text-right text-[10px] leading-[1.45] text-ink-soft">
          {site.address.line1}, {site.address.line2}
          <br />
          {site.phones[0]} · {site.emails[0]}
          <br />
          {site.url.replace("https://", "")}
        </p>
      </header>

      <div className="mt-[10px] flex items-center justify-between gap-4">
        <p className="text-[11px]">
          Form no. <strong className="text-[13px] tabular-nums">{formNumber(a.form_no)}</strong>
        </p>
        <h1 className="text-[17px] font-bold tracking-[0.16em] uppercase">Admission Form</h1>
        <p className="text-[11px]">
          Date <strong>{formatDate(a.created_at)}</strong>
        </p>
      </div>

      <div className="mt-[12px] flex gap-[16px]">
        <div className="grid min-w-0 flex-1 grid-cols-6 content-start gap-x-[14px] gap-y-[8px]">
          <Cell label="Course applied for" value={a.course} className="col-span-6" />
          <Cell label="Name of student" value={a.full_name} className="col-span-6" />
          <Cell label="Date of birth" value={a.date_of_birth ? formatDate(a.date_of_birth) : null} className="col-span-2" />
          <Cell label="Gender" value={genderLabel(a.gender)} className="col-span-2" />
          <Cell label="Height" value={a.height_cm ? `${a.height_cm} cm` : null} className="col-span-2" />
          <Cell label="Aadhaar number" value={formatAadhaar(a.aadhaar_no)} className="col-span-3" />
          <Cell label="PAN number" value={a.pan_no} className="col-span-3" />
        </div>
        <div className="flex h-[45mm] w-[35mm] shrink-0 items-center justify-center border border-ink p-[6px] text-center text-[9.5px] leading-snug text-muted">
          Affix a recent passport-size photograph
        </div>
      </div>

      <div className="mt-[8px] grid grid-cols-6 gap-x-[14px] gap-y-[8px]">
        <Cell label="Mobile number" value={a.phone} className="col-span-2" />
        <Cell label="WhatsApp / alternate" value={a.alt_phone} className="col-span-2" />
        <Cell label="Email" value={a.email} className="col-span-2" />
      </div>

      <Heading>Parents and home contact</Heading>
      <div className="grid grid-cols-6 gap-x-[14px] gap-y-[8px]">
        <Cell label="Father's / guardian's name" value={a.father_name} className="col-span-2" />
        <Cell label="Mother's name" value={a.mother_name} className="col-span-2" />
        <Cell label="Home contact number" value={a.guardian_phone} className="col-span-2" />
        <Cell label="Home address" value={a.address} className="col-span-6" />
        <Cell label="City, state" value={cityLine} className="col-span-4" />
        <Cell label="PIN code" value={a.pincode} className="col-span-2" />
      </div>

      <Heading>Education</Heading>
      <table className="w-full border-collapse text-[11.5px]">
        <thead>
          <tr className="text-left text-[8.5px] tracking-[0.08em] text-muted uppercase">
            <th className="w-[16%] border border-line px-[6px] py-[3px] font-semibold">Examination</th>
            <th className="border border-line px-[6px] py-[3px] font-semibold">Board / university</th>
            <th className="w-[16%] border border-line px-[6px] py-[3px] font-semibold">Year of passing</th>
            <th className="w-[18%] border border-line px-[6px] py-[3px] font-semibold">Marks (% / CGPA)</th>
          </tr>
        </thead>
        <tbody>
          {educationLevels.map((level) => {
            const row = a.education.find((r) => r.level === level);
            return (
              <tr key={level} className="h-[24px] font-medium">
                <td className="border border-line px-[6px]">{level}</td>
                <td className="border border-line px-[6px]">{row?.board}</td>
                <td className="border border-line px-[6px] tabular-nums">{row?.year}</td>
                <td className="border border-line px-[6px] tabular-nums">{row?.marks}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-[8px] grid grid-cols-6 gap-x-[14px]">
        <Cell label="Work experience, if any" value={a.experience} className="col-span-6" />
      </div>

      <div className="break-inside-avoid">
        <Heading>Declaration</Heading>
        <p className="text-[11px] leading-[1.5] text-ink-soft">{declaration}</p>
        <div className="mt-[10px] grid grid-cols-2 gap-x-[14px]">
          <Cell label="Place" />
          <Cell label="Date" />
        </div>
        <div className="mt-[6px] grid grid-cols-2 gap-x-[40px]">
          <SignatureBox label="Signature of student" note={a.full_name} />
          <SignatureBox label="Authorised signatory, with seal" note={site.name} />
        </div>
      </div>

      <div className="mt-[14px] break-inside-avoid border border-ink px-[10px] pt-[6px] pb-[10px]">
        <p className="text-[10px] font-bold tracking-[0.12em] uppercase">For office use only</p>
        <div className="mt-[6px] grid grid-cols-4 gap-x-[14px]">
          <Cell label="Student ID / roll no." />
          <Cell label="Batch" />
          <Cell label="Date of joining" />
          <Cell label="Total course fee (₹)" />
        </div>
        <p className="mt-[8px] text-[8.5px] font-semibold tracking-[0.08em] text-muted uppercase">Documents received</p>
        <ul className="mt-[4px] grid grid-cols-2 gap-x-[14px] gap-y-[3px] text-[10.5px]">
          {documents.map((d) => (
            <li key={d} className="flex items-start gap-[6px]">
              <span className="mt-[2px] size-[10px] shrink-0 border border-ink" />
              {d}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
