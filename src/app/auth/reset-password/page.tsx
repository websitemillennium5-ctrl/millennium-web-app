import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/login";
import { NewPasswordForm } from "@/components/portal/password-reset-forms";

// no-referrer: the one-time token is in the URL and must not leak to other sites
export const metadata: Metadata = { title: "Set a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPassword({ searchParams }: PageProps<"/auth/reset-password">) {
  const { token, portal: from } = await searchParams;
  const portal = from === "admin" ? "admin" : "student";
  if (typeof token !== "string" || !token) redirect(`/auth/forgot-password?portal=${portal}`);
  return (
    <AuthShell portal={portal}>
      <NewPasswordForm portal={portal} token={token} />
    </AuthShell>
  );
}
