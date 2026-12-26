"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, MapPin, Phone, Plane, Send } from "lucide-react";
import { submitAdmission } from "@/app/actions/admission";
import { declaration, educationLevels, genders } from "@/lib/admissions";
import { Confetti } from "@/components/confetti";
import { WhatsAppIcon } from "@/components/icons";
import { courses, documents, site, telHref, whatsappHref } from "@/lib/site";

const field =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition placeholder:text-muted/70 focus:border-ink focus:ring-4 focus:ring-ink/5";

function Field({ label, required, className = "", children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">
        {label}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
    </label>
  );
}

function Section({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <legend className="float-left mb-5 flex w-full items-center gap-3 text-lg font-semibold tracking-tight">
        <span className="flex size-7 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">{step}</span>
        {title}
      </legend>
      <div className="clear-both grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type Receipt = { name: string; course: string; formNo: string; date: string };

/** Three-letter "airport code" for a course, e.g. Aviation Cabin Crew → ACC (same as the student boarding pass). */
const courseCode = (text: string) =>
  text
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .map((w) => w[0].toUpperCase())
    .join("")
    .padEnd(3, "X")
    .slice(0, 3);

/** Bar widths (1–3px) derived from the form number, so every pass gets its own barcode. */
function barWidths(value: string, count = 44) {
  let seed = [...value].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return Array.from({ length: count }, () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return 1 + (seed % 3);
  });
}

function PassField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-white/50 uppercase">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold sm:text-base" title={value}>
        {value}
      </p>
    </div>
  );
}

const nextSteps = [
  { title: "Visit the academy", text: `${site.address.line1}, ${site.address.line2}. ${site.hours}.` },
  { title: "Sign your form", text: "Your form will be printed and waiting at the front desk. Just quote your form number." },
  { title: "Hand in your documents", text: "Bring the originals and one photocopy of each, and choose your batch." },
];

/** Shown in place of the form once it is saved: the submission as a boarding pass, then what to do next. */
function AdmissionReceived({ name, course, formNo, date }: Receipt) {
  const first = name.split(" ")[0] || "there";
  const short = courses.find((c) => c.title === course)?.short ?? course;
  const [party, setParty] = useState<"on" | "fading" | "over">("on");
  useEffect(() => {
    const fade = setTimeout(() => setParty("fading"), 6000);
    const end = setTimeout(() => setParty("over"), 7200);
    return () => {
      clearTimeout(fade);
      clearTimeout(end);
    };
  }, []);
  const message = `Hello Millennium Air Hostess Academy, I have submitted my admission form.\nName: ${name}\nCourse: ${course}\nForm no.: ${formNo}`;

  return (
    <div role="status" aria-live="polite">
      {/* A short celebration over the whole card, then it clears so the details are easy to read */}
      {party !== "over" && <Confetti className={`rounded-[2rem] transition-opacity duration-1000 ${party === "fading" ? "opacity-0" : ""}`} />}

      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-good/10 px-3 py-1 text-xs font-semibold text-good">
          <CheckCircle2 className="size-3.5" /> Form received
        </span>
        <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
          Thank you, {first}. <em className="font-serif font-normal text-brand italic">Your journey starts here.</em>
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted">Keep your form number handy. You&apos;ll need it when you visit the academy.</p>
      </div>

      {/* The submission as a boarding pass */}
      <div className="relative mt-8 overflow-hidden rounded-3xl bg-ink text-white shadow-2xl shadow-ink/25">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 size-64 rounded-full bg-gold/15 blur-3xl" />

        <div className="relative p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase sm:text-[11px]">
            <span>Admission pass</span>
            <span>{site.shortName} Academy</span>
          </div>

          <div className="mt-6 flex items-center gap-3 sm:gap-5">
            <div>
              <p className="text-4xl font-semibold tracking-tight sm:text-5xl">PAT</p>
              <p className="mt-1 text-xs text-white/60">Patna</p>
            </div>
            <div className="flex flex-1 items-center gap-2 text-gold">
              <span className="h-px flex-1 border-t border-dashed border-white/30" />
              <Plane className="size-5 shrink-0 rotate-45" />
              <span className="h-px flex-1 border-t border-dashed border-white/30" />
            </div>
            <div className="text-right">
              <p className="text-4xl font-semibold tracking-tight sm:text-5xl">{courseCode(course)}</p>
              <p className="mt-1 text-xs text-white/60">{short}</p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-[1.4fr_1.4fr_1fr]">
            <PassField label="Passenger" value={name} />
            <PassField label="Course" value={course} />
            <PassField label="Date" value={date} />
          </div>
        </div>

        {/* Perforation, with a notch punched out of each edge */}
        <div className="relative">
          <span className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-white" />
          <span className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-white" />
          <div className="mx-6 border-t-2 border-dashed border-white/20" />
        </div>

        <div className="relative flex items-center justify-between gap-6 p-6 sm:px-8">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-white/50 uppercase">Form number</p>
            <p className="mt-1 text-3xl font-semibold tracking-wide text-gold tabular-nums">{formNo}</p>
          </div>
          <div className="flex h-12 items-stretch gap-[2px] opacity-90" aria-hidden>
            {barWidths(formNo).map((w, i) => (
              <span key={i} className="bg-white" style={{ width: w }} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-8 sm:grid-cols-[1.15fr_1fr]">
        <div>
          <h3 className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">What happens next</h3>
          <ol className="relative mt-5 space-y-6 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-line">
            {nextSteps.map((step, i) => (
              <li key={step.title} className="relative flex gap-4">
                <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white ring-4 ring-white">{i + 1}</span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl bg-mist p-6">
          <h3 className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Bring along</h3>
          <ul className="mt-4 space-y-3">
            {documents.map((d) => (
              <li key={d} className="flex gap-2.5 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-8">
        <a
          href={site.address.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold whitespace-nowrap text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark"
        >
          <MapPin className="size-4" /> Get directions
        </a>
        <a
          href={whatsappHref(message)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold whitespace-nowrap text-white transition hover:brightness-95"
        >
          <WhatsAppIcon className="size-4" /> WhatsApp us
        </a>
        <a
          href={telHref(site.phones[0])}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold whitespace-nowrap transition hover:border-ink"
        >
          <Phone className="size-4" /> {site.phones[0]}
        </a>
      </div>
    </div>
  );
}

/**
 * Public admission form (/admissions/apply). Saves the student's details for the front office, which prints the
 * form for the student and the academy to sign. `today` (yyyy-mm-dd, India) caps the date of birth.
 */
export function AdmissionForm({ today, defaultCourse = "" }: { today: string; defaultCourse?: string }) {
  const [sending, startSending] = useTransition();
  const [done, setDone] = useState<Receipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    setError(null);
    startSending(async () => {
      const result = await submitAdmission({
        course: value("course"),
        full_name: value("full_name"),
        date_of_birth: value("date_of_birth"),
        gender: value("gender"),
        phone: value("phone"),
        alt_phone: value("alt_phone"),
        email: value("email"),
        father_name: value("father_name"),
        mother_name: value("mother_name"),
        guardian_phone: value("guardian_phone"),
        address: value("address"),
        city: value("city"),
        state: value("state"),
        pincode: value("pincode"),
        height_cm: value("height_cm"),
        aadhaar_no: value("aadhaar_no"),
        pan_no: value("pan_no"),
        education: educationLevels.map((level, i) => ({ level, board: value(`edu_board_${i}`), year: value(`edu_year_${i}`), marks: value(`edu_marks_${i}`) })),
        experience: value("experience"),
        heard_from: value("heard_from"),
        website: value("website"),
      }).catch(() => ({ ok: false as const, error: "Something went wrong and your form was not submitted. Please try again, or call us." }));
      if (!result.ok) return setError(result.error);
      setDone({
        name: value("full_name"),
        course: value("course"),
        formNo: result.formNo,
        date: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date()),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (done) return <AdmissionReceived {...done} />;

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <Section step={1} title="Course">
        <Field label="Course applying for" required className="sm:col-span-2">
          <select name="course" required defaultValue={defaultCourse} className={field}>
            <option value="" disabled>
              Choose a course
            </option>
            {courses.map((c) => (
              <option key={c.slug} value={c.title}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section step={2} title="About you">
        <Field label="Full name (as on your mark sheet)" required className="sm:col-span-2">
          <input name="full_name" required maxLength={120} autoComplete="name" className={field} />
        </Field>
        <Field label="Date of birth" required>
          <input name="date_of_birth" type="date" required max={today} autoComplete="bday" className={field} />
        </Field>
        <Field label="Gender">
          <select name="gender" defaultValue="" className={field}>
            <option value="">Select</option>
            {genders.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Aadhaar number" required>
          <input name="aadhaar_no" required inputMode="numeric" pattern="(\d\s?){12}" maxLength={14} placeholder="12 digits" autoComplete="off" className={field} />
        </Field>
        <Field label="PAN number (if you have one)">
          <input name="pan_no" pattern="[A-Za-z]{5}\d{4}[A-Za-z]" maxLength={10} placeholder="ABCDE1234F" autoComplete="off" className={`${field} uppercase placeholder:normal-case`} />
        </Field>
        <Field label="Height in cm (for cabin crew)">
          <input name="height_cm" type="number" inputMode="decimal" min={100} max={230} step="0.1" className={field} />
        </Field>
        <Field label="Your mobile number" required>
          <input name="phone" type="tel" required autoComplete="tel" pattern="[0-9+\s\-]{10,15}" className={field} />
        </Field>
        <Field label="WhatsApp / alternate number">
          <input name="alt_phone" type="tel" pattern="[0-9+\s\-]{10,15}" className={field} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" autoComplete="email" maxLength={160} className={field} />
        </Field>
      </Section>

      <Section step={3} title="Parents & home contact">
        <Field label="Father's / guardian's name" required>
          <input name="father_name" required maxLength={120} className={field} />
        </Field>
        <Field label="Mother's name">
          <input name="mother_name" maxLength={120} className={field} />
        </Field>
        <Field label="Home contact number (parent / guardian)" required className="sm:col-span-2">
          <input name="guardian_phone" type="tel" required pattern="[0-9+\s\-]{10,15}" className={field} />
        </Field>
        <Field label="Home address" required className="sm:col-span-2">
          <textarea name="address" rows={2} required maxLength={300} autoComplete="street-address" className={field} />
        </Field>
        <Field label="City / district">
          <input name="city" maxLength={80} autoComplete="address-level2" className={field} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="State">
            <input name="state" maxLength={80} autoComplete="address-level1" className={field} />
          </Field>
          <Field label="PIN code">
            <input name="pincode" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="postal-code" className={field} />
          </Field>
        </div>
      </Section>

      <Section step={4} title="Education">
        <div className="space-y-4 sm:col-span-2">
          {educationLevels.map((level, i) => {
            const required = i < 2;
            return (
              <div key={level} className="grid gap-3 rounded-2xl bg-mist p-4 sm:grid-cols-[5.5rem_1fr_6rem_7rem] sm:items-center">
                <p className="text-sm font-semibold">
                  {level}
                  {!required && <span className="block text-xs font-normal text-muted">if any</span>}
                </p>
                <input name={`edu_board_${i}`} required={required} maxLength={120} placeholder="Board / university" aria-label={`${level}: board or university`} className={field} />
                <input name={`edu_year_${i}`} required={required} inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="Year" aria-label={`${level}: year of passing`} className={field} />
                <input name={`edu_marks_${i}`} maxLength={20} placeholder="% / CGPA" aria-label={`${level}: marks`} className={field} />
              </div>
            );
          })}
        </div>
        <Field label="Work experience, if any" className="sm:col-span-2">
          <textarea name="experience" rows={2} maxLength={1000} className={field} />
        </Field>
        <Field label="How did you hear about us?" className="sm:col-span-2">
          <input name="heard_from" maxLength={120} placeholder="Friend, Instagram, newspaper…" className={field} />
        </Field>
      </Section>

      {/* Honeypot: off-screen and skipped by keyboards and screen readers */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="border-t border-line pt-8">
        <label className="flex gap-3 text-sm leading-relaxed text-ink-soft">
          <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-brand" />
          <span>{declaration}</span>
        </label>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-brand-soft px-4 py-3 text-sm text-brand">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60 sm:w-auto"
        >
          {sending ? "Submitting…" : "Submit admission form"} <Send className="size-4" />
        </button>
      </div>
    </form>
  );
}
