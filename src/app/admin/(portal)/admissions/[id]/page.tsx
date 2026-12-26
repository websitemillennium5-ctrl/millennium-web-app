import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { deleteAdmission } from "@/app/admin/actions";
import { AdmissionSheet } from "@/components/portal/admission-sheet";
import { ConfirmButton } from "@/components/portal/form";
import { PrintButton } from "@/components/portal/print-button";
import { formNumber } from "@/lib/admissions";
import { requirePage } from "@/lib/auth";
import { getAdmission } from "@/lib/data";

export default async function AdmissionDetail({ params }: PageProps<"/admin/admissions/[id]">) {
  await requirePage("admissions");
  const admission = await getAdmission((await params).id);
  if (!admission) notFound();

  return (
    <>
      {/* Toolbar: on screen only, the printed page is just the form */}
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin/admissions" className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
          <ArrowLeft className="size-4" strokeWidth={1.75} /> All admission forms
        </Link>
        <div className="flex items-center gap-2">
          <form action={deleteAdmission}>
            <input type="hidden" name="id" value={admission.id} />
            <ConfirmButton
              message={`Delete admission form ${formNumber(admission.form_no)}? ${admission.full_name}'s details will be removed and can't be recovered.`}
              confirmLabel="Delete"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
            >
              <Trash2 className="size-4" strokeWidth={1.75} /> Delete
            </ConfirmButton>
          </form>
          <PrintButton>Print form</PrintButton>
        </div>
      </div>
      <AdmissionSheet admission={admission} />
    </>
  );
}
