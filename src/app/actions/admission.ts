"use server";

import { after } from "next/server";
import { educationLevels, formNumber, genders, type AdmissionInput, type EducationRow } from "@/lib/admissions";
import { sendFormEmail } from "@/lib/email";
import { istDay } from "@/lib/format";
import { courses } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

export type AdmissionResult = { ok: true; formNo: string } | { ok: false; error: string };

const clean = (value: unknown, max = 160) => (typeof value === "string" ? value.trim().slice(0, max) : "") || null;
const phoneOk = (value: string | null) => !!value && /^[0-9+\s-]{10,15}$/.test(value);

/**
 * Public admission form (/admissions/apply): saves the student's details for the front office to print and
 * file, and emails the academy that a new form has arrived.
 */
export async function submitAdmission(input: AdmissionInput): Promise<AdmissionResult> {
  // Filled-in honeypot: pretend it worked so the bot moves on, and save nothing
  if (clean(input.website)) return { ok: true, formNo: formNumber(0) };

  const course = courses.find((c) => c.title === input.course)?.title;
  const full_name = clean(input.full_name, 120);
  const phone = clean(input.phone, 20);
  const date_of_birth = clean(input.date_of_birth, 10);
  if (!course) return { ok: false, error: "Please choose the course you are applying for." };
  if (!full_name) return { ok: false, error: "Please enter your full name." };
  if (!phoneOk(phone)) return { ok: false, error: "Please enter a valid phone number." };
  if (!date_of_birth || !/^\d{4}-\d{2}-\d{2}$/.test(date_of_birth) || Number.isNaN(Date.parse(date_of_birth)) || date_of_birth > istDay()) {
    return { ok: false, error: "Please enter your date of birth." };
  }

  const email = clean(input.email);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "That email address doesn't look right." };
  const pincode = clean(input.pincode, 6);
  if (pincode && !/^\d{6}$/.test(pincode)) return { ok: false, error: "The PIN code should be 6 digits." };
  const aadhaar_no = (clean(input.aadhaar_no, 20) ?? "").replace(/[\s-]/g, "");
  if (!/^\d{12}$/.test(aadhaar_no)) return { ok: false, error: "The Aadhaar number should be 12 digits." };
  const pan_no = (clean(input.pan_no, 12) ?? "").replace(/\s/g, "").toUpperCase() || null;
  if (pan_no && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan_no)) return { ok: false, error: "That PAN doesn't look right. It has 5 letters, 4 digits and a letter, like ABCDE1234F." };
  const father_name = clean(input.father_name, 120);
  const guardian_phone = clean(input.guardian_phone, 20);
  const address = clean(input.address, 300);
  if (!father_name) return { ok: false, error: "Please enter your father's or guardian's name." };
  if (!phoneOk(guardian_phone)) return { ok: false, error: "Please enter a valid home contact number." };
  if (!address) return { ok: false, error: "Please enter your home address." };
  const height = Number(clean(input.height_cm, 6));
  const gender = genders.find((g) => g.value === input.gender)?.value ?? null;

  // One row per known level, in order; rows left completely blank are dropped
  const education: EducationRow[] = educationLevels.flatMap((level) => {
    const row = Array.isArray(input.education) ? input.education.find((r) => r?.level === level) : undefined;
    const board = clean(row?.board, 120);
    const year = clean(row?.year, 4);
    const marks = clean(row?.marks, 20);
    return board || year || marks ? [{ level, board: board ?? "", year: year ?? "", marks: marks ?? "" }] : [];
  });

  const admission = {
    course,
    full_name,
    date_of_birth,
    gender,
    phone,
    alt_phone: clean(input.alt_phone, 20),
    email,
    father_name,
    mother_name: clean(input.mother_name, 120),
    guardian_phone,
    address,
    city: clean(input.city, 80),
    state: clean(input.state, 80),
    pincode,
    aadhaar_no,
    pan_no,
    height_cm: height >= 100 && height <= 230 ? Math.round(height * 10) / 10 : null,
    education,
    experience: clean(input.experience, 1000),
    heard_from: clean(input.heard_from, 120),
  };

  const { data, error } = await createAdminClient().from("admissions").insert(admission).select("id, form_no").single();
  if (error || !data) {
    console.error("Saving admission form failed:", error?.message);
    return { ok: false, error: "Something went wrong and your form was not submitted. Please try again, or call us." };
  }

  const formNo = formNumber(data.form_no);
  after(() =>
    sendFormEmail({
      kind: "admission",
      subject: `New admission form: ${full_name} · ${course}`,
      title: full_name,
      subtitle: `Applying for ${course}`,
      phone,
      email,
      replyTo: email,
      admin: { href: `/admin/admissions/${data.id}`, label: "Open form to print", all: "/admin/admissions", allLabel: "Open all admission forms" },
      fields: {
        "Form no.": formNo,
        Course: course,
        "Father's name": admission.father_name,
        City: [admission.city, admission.state].filter(Boolean).join(", "),
      },
    }),
  );
  return { ok: true, formNo };
}
