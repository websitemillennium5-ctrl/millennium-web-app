import Link from "next/link";
import { MessageCircle, Phone, Printer, Search } from "lucide-react";
import { CopyButton } from "@/components/portal/copy-button";
import { initials } from "@/components/portal/student-card";
import { ago } from "@/components/portal/student-table";
import { Empty, PageTitle } from "@/components/portal/ui";
import { formNumber } from "@/lib/admissions";
import { requirePage } from "@/lib/auth";
import { getAdmissions } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { whatsappHref } from "@/lib/leads";
import { site } from "@/lib/site";

const cell = "border-b border-line px-3 py-3 align-middle first:pl-4 last:pr-4";
const head = `${cell} bg-mist/60 py-2.5 text-[10.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-muted uppercase`;
const round = "flex size-7 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition hover:border-ink/25 hover:bg-mist hover:text-ink";

export default async function AdminAdmissions({ searchParams }: PageProps<"/admin/admissions">) {
  await requirePage("admissions");
  const { q: raw } = await searchParams;
  const q = typeof raw === "string" ? raw.trim().slice(0, 100) : "";
  const all = await getAdmissions();
  const needle = q.toLowerCase();
  const admissions = needle
    ? all.filter((a) => [a.full_name, a.phone, a.email, a.city, a.course, formNumber(a.form_no)].some((v) => v?.toLowerCase().includes(needle)))
    : all;
  const formUrl = `${site.url}/admissions/apply`;

  return (
    <>
      <PageTitle
        title="Admissions"
        text="Admission forms filled in on the website. Open one to print it for the student's file."
        action={
          <span className="flex items-center gap-2 rounded-full border border-line py-1 pr-1 pl-3.5 text-[12.5px] text-muted">
            <a href="/admissions/apply" target="_blank" rel="noreferrer" className="truncate hover:text-ink">
              {formUrl.replace("https://www.", "")}
            </a>
            <CopyButton text={formUrl} label="Copy the form link to share with a student" small />
          </span>
        }
      />

      <form action="/admin/admissions" className="mb-5 flex h-10 items-center gap-2 rounded-xl border border-line bg-white pr-1 pl-3.5 transition focus-within:ring-2 focus-within:ring-ink/10">
        <Search className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name, phone, course or form number"
          aria-label="Search admission forms"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/60"
        />
        {q && (
          <Link href="/admin/admissions" className="rounded-full px-2.5 py-1 text-xs text-muted hover:bg-mist hover:text-ink">
            Clear
          </Link>
        )}
        <span className="px-2 text-xs text-muted tabular-nums">
          {admissions.length} {admissions.length === 1 ? "form" : "forms"}
        </span>
      </form>

      {admissions.length === 0 ? (
        <Empty>{q ? "No admission forms match this search." : "No admission forms yet. Share the form link above with a student to get started."}</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[56rem] table-fixed border-separate border-spacing-0 text-left text-sm">
            <colgroup>
              <col style={{ width: "11%" }} />
              <col style={{ width: "25%" }} />
              <col style={{ width: "19%" }} />
              <col style={{ width: "21%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "12%" }} />
            </colgroup>
            <thead>
              <tr>
                {["Form no.", "Student", "Contact", "Course", "Received", ""].map((label, i) => (
                  <th key={i} scope="col" className={head}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {admissions.map((a) => {
                const href = `/admin/admissions/${a.id}`;
                const whatsapp = whatsappHref(a.phone);
                return (
                  <tr key={a.id} className="transition-colors hover:bg-mist/50">
                    <td className={`${cell} font-medium text-ink tabular-nums`}>
                      <Link href={href} className="hover:underline">
                        {formNumber(a.form_no)}
                      </Link>
                    </td>
                    <td className={cell}>
                      <Link href={href} className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mist text-[11.5px] font-semibold text-ink-soft" aria-hidden>
                          {initials(a.full_name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink" title={a.full_name}>
                            {a.full_name}
                          </span>
                          <span className="block truncate text-xs text-muted">{[a.city, a.state].filter(Boolean).join(", ") || "City not given"}</span>
                        </span>
                      </Link>
                    </td>
                    <td className={cell}>
                      <span className="block truncate text-ink-soft tabular-nums">{a.phone}</span>
                      <span className="mt-1.5 flex gap-1.5">
                        <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${a.full_name}`} title={`Call ${a.full_name}`} className={round}>
                          <Phone className="size-3.5" strokeWidth={1.75} />
                        </a>
                        {whatsapp && (
                          <a href={whatsapp} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${a.full_name}`} title={`WhatsApp ${a.full_name}`} className={round}>
                            <MessageCircle className="size-3.5" strokeWidth={1.75} />
                          </a>
                        )}
                      </span>
                    </td>
                    <td className={`${cell} text-ink-soft`}>
                      <span className="block truncate" title={a.course}>
                        {a.course}
                      </span>
                    </td>
                    <td className={cell}>
                      <span className="block truncate text-ink-soft">{ago(a.created_at)}</span>
                      <span className="block truncate text-xs text-muted tabular-nums">{formatDate(a.created_at)}</span>
                    </td>
                    <td className={`${cell} text-right`}>
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink transition hover:border-ink/30 hover:bg-mist"
                      >
                        <Printer className="size-3.5" strokeWidth={1.75} /> Open
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
