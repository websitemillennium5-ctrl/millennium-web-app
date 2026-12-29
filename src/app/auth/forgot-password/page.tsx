import type { Metadata } from "next";
import { AuthShell } from "@/components/portal/login";
import { ForgotPasswordForm } from "@/components/portal/password-reset-forms";
import { canEmailResetLinks } from "@/lib/email";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default async function ForgotPassword({ searchParams }: PageProps<"/auth/forgot-password">) {
  const portal = (await searchParams).portal === "admin" ? "admin" : "student";
  return (
    <AuthShell portal={portal}>
      <ForgotPasswordForm portal={portal} canEmail={canEmailResetLinks()} />
    </AuthShell>
  );
}
