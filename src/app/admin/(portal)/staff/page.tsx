import { ChevronDown } from "lucide-react";
import { createStaff, removeStaff, resetStaffPassword, setStaffRole } from "@/app/admin/actions";
import { requireStaff, type Profile } from "@/lib/auth";
import { pageKeys } from "@/lib/portal-pages";
import { createClient } from "@/lib/supabase/server";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/portal/form";
import { ResetPassword } from "@/components/portal/reset-password";
import { StaffAccessFields, StaffPageAccess } from "@/components/portal/page-access";
import { Card, Field, Input, PageTitle } from "@/components/portal/ui";
import { initials } from "@/components/portal/student-card";

export default async function StaffPage() {
  const me = await requireStaff("admin");
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").in("role", ["staff", "admin"]).order("created_at");
  const staff = (data ?? []) as Profile[];

  return (
    <>
      <PageTitle title="Staff" text="Admins see every page and manage the team. Staff see only the pages you allow." />
      <div className="grid items-start gap-5 lg:grid-cols-5">
        <Card title="Add staff member" className="h-fit lg:col-span-2">
          <ActionForm action={createStaff} resetOnSuccess className="space-y-3.5">
            <Field label="Full name *">
              <Input name="full_name" required />
            </Field>
            <Field label="Email *">
              <Input name="email" type="email" required autoComplete="off" />
            </Field>
            <Field label="Phone">
              <Input name="phone" type="tel" />
            </Field>
            <Field label="Password" hint="Leave blank to generate one.">
              <Input name="password" autoComplete="off" minLength={8} />
            </Field>
            <StaffAccessFields />
            <SubmitButton>Create account</SubmitButton>
          </ActionForm>
        </Card>

        <Card title="Team" className="lg:col-span-3" action={<span className="text-xs text-muted">{staff.length} {staff.length === 1 ? "member" : "members"}</span>}>
          <ul className="divide-y divide-line">
            {staff.map((s) => {
              const admin = s.role === "admin";
              const name = s.full_name || s.email || "";
              const allowed = s.portal_pages ? pageKeys.filter((k) => s.portal_pages!.includes(k)).length : pageKeys.length;
              const row = "-mx-2 flex items-center gap-3 rounded-xl px-2 py-2";
              const head = (
                <>
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${admin ? "bg-accent text-white" : "bg-mist text-ink-soft"}`}>
                    {initials(name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                      <span className="truncate">{name}</span>
                      {s.id === me.id && <span className="rounded-full bg-mist px-1.5 text-[10.5px] font-medium text-muted">You</span>}
                    </p>
                    <p className="truncate text-xs text-muted">{s.email}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${admin ? "bg-accent/10 text-accent-dark" : "bg-mist text-ink-soft"}`}>
                    {admin ? "Admin" : allowed === pageKeys.length ? "Staff" : `Staff · ${allowed} ${allowed === 1 ? "page" : "pages"}`}
                  </span>
                </>
              );
              return (
                <li key={s.id} className="py-1 first:pt-0 last:pb-0">
                  {s.id === me.id ? (
                    <div className={row}>
                      {head}
                      <span className="size-4 shrink-0" />
                    </div>
                  ) : (
                    <details className="group">
                      <summary className={`${row} cursor-pointer list-none transition hover:bg-mist/60 [&::-webkit-details-marker]:hidden`}>
                        {head}
                        <ChevronDown className="size-4 shrink-0 text-muted transition group-open:rotate-180" />
                      </summary>
                      <div className="mt-1 mb-2 ml-11 rounded-xl border border-line p-3.5">
                        {!admin && <StaffPageAccess id={s.id} pages={s.portal_pages} />}
                        <div className={`-mx-2 -mb-1.5 flex flex-wrap items-center gap-x-0.5 gap-y-2 ${admin ? "" : "mt-3 border-t border-line pt-2"}`}>
                          <form action={setStaffRole}>
                            <input type="hidden" name="id" value={s.id} />
                            <input type="hidden" name="role" value={admin ? "staff" : "admin"} />
                            <button className="rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-mist hover:text-ink">
                              {admin ? "Make staff" : "Make admin"}
                            </button>
                          </form>
                          <ResetPassword portal="admin" action={resetStaffPassword.bind(null, s.id)} student={{ ...s, roll_no: null }} />
                          <form action={removeStaff} className="ml-auto">
                            <input type="hidden" name="id" value={s.id} />
                            <ConfirmButton message={`Remove ${name}'s access?`}>Remove</ConfirmButton>
                          </form>
                        </div>
                      </div>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
