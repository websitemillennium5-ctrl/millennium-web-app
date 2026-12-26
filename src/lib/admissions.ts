/** Admission forms submitted on /admissions/apply and printed from the admin Admissions page. */

export const genders = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
] as const;
export type Gender = (typeof genders)[number]["value"];

/** Rows of the education table, on the public form and on the printed sheet. Only the first two are required. */
export const educationLevels = ["10th", "12th", "Graduation"] as const;
export type EducationLevel = (typeof educationLevels)[number];
export type EducationRow = { level: EducationLevel; board: string; year: string; marks: string };

export type Admission = {
  id: string;
  form_no: number;
  course: string;
  full_name: string;
  date_of_birth: string | null;
  gender: Gender | null;
  phone: string;
  alt_phone: string | null;
  email: string | null;
  father_name: string | null;
  mother_name: string | null;
  guardian_phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  height_cm: number | null;
  /** 12 digits, no spaces */
  aadhaar_no: string | null;
  pan_no: string | null;
  education: EducationRow[];
  experience: string | null;
  heard_from: string | null;
  created_at: string;
};

/** What the public form sends: every value as typed, validated again on the server. */
export type AdmissionInput = {
  course: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  phone: string;
  alt_phone: string;
  email: string;
  father_name: string;
  mother_name: string;
  guardian_phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  height_cm: string;
  aadhaar_no: string;
  pan_no: string;
  education: { level: string; board: string; year: string; marks: string }[];
  experience: string;
  heard_from: string;
  /** Hidden field people never see; bots that fill every input give themselves away. */
  website: string;
};

/** "ADM-0042": the serial printed on the form and written on the student's file. */
export const formNumber = (n: number) => `ADM-${String(n).padStart(4, "0")}`;

/** "1234 5678 9012", the way it is printed on the card. */
export const formatAadhaar = (value: string | null) => value?.replace(/(\d{4})(?=\d)/g, "$1 ") ?? null;

export const genderLabel = (value: string | null) => genders.find((g) => g.value === value)?.label ?? null;

/** Shown above the submit button on the public form and above the signatures on the printed sheet. */
export const declaration =
  "I declare that the information given in this form is true and correct to the best of my knowledge. I agree to follow the rules and regulations of the academy, and I understand that my admission may be cancelled if any of this information is found to be incorrect.";
