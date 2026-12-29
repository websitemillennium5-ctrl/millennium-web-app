"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { requestPasswordReset, setNewPassword } from "@/app/actions/auth";
import { site, telHref } from "@/lib/site";
import { FormMessage } from "@/components/portal/form";
import { IconField, PasswordField, PrimaryButton, loginInput } from "@/components/portal/login";

type Portal = "student" | "admin";

function Heading({ title, text }: { title: string; text: React.ReactNode }) {
  return (
    <>
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#a7222d]/10 text-[#a7222d]">
        <KeyRound className="size-6" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
    </>
  );
}

function BackToLogin({ portal }: { portal: Portal }) {
  return (
    <p className="mt-6 border-t border-line pt-5 text-center text-sm">
      <Link href={`/${portal}/login`} className="inline-flex items-center gap-1.5 font-semibold text-[#a7222d] underline-offset-2 hover:underline">
        <ArrowLeft className="size-4" /> Back to sign in
      </Link>
    </p>
  );
}

/** "Forgot password?" page. Without a way to email links (`canEmail` false) it says who can reset the password instead. */
export function ForgotPasswordForm({ portal, canEmail }: { portal: Portal; canEmail: boolean }) {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  const isStudent = portal === "student";
  const phone = (
    <a href={telHref(site.phones[0])} className="font-semibold whitespace-nowrap text-ink">
      {site.phones[0]}
    </a>
  );

  if (!canEmail) {
    return (
      <>
        <Heading
          title="Forgot your password?"
          text={
            isStudent ? (
              <>Call the front office on {phone} and they&apos;ll give you a new password right away. You can change it afterwards under Profile → Change password.</>
            ) : (
              <>Ask an academy admin to reset it for you: they can do it from the Staff page in the portal and share your new password. If no admin can sign in, call {phone}.</>
            )
          }
        />
        <BackToLogin portal={portal} />
      </>
    );
  }

  return (
    <>
      <Heading
        title="Forgot your password?"
        text={`Enter your ${isStudent ? "email or roll number" : "staff email"} and we'll email you a link to set a new one.`}
      />
      {state?.ok ? (
        <div className="mt-8">
          <FormMessage state={state} />
        </div>
      ) : (
        <form action={action} className="mt-8 space-y-5">
          <input type="hidden" name="portal" value={portal} />
          <IconField label={isStudent ? "Email or roll number" : "Email address"} icon={Mail}>
            <input
              name="identifier"
              type={isStudent ? "text" : "email"}
              autoComplete="email"
              required
              autoCapitalize="none"
              spellCheck={false}
              className={loginInput}
            />
          </IconField>
          <FormMessage state={state} />
          <PrimaryButton pendingLabel="Sending…">Email me a reset link</PrimaryButton>
        </form>
      )}
      <BackToLogin portal={portal} />
    </>
  );
}

/** The page the emailed link opens: choose a new password. */
export function NewPasswordForm({ portal, token }: { portal: Portal; token: string }) {
  const [state, action] = useActionState(setNewPassword, undefined);
  return (
    <>
      <Heading title="Set a new password" text="Choose a password of at least 8 characters. You'll be signed in straight away." />
      <form action={action} className="mt-8 space-y-5">
        <input type="hidden" name="token" value={token} />
        <PasswordField label="New password" autoComplete="new-password" />
        <PasswordField name="confirm" label="Confirm new password" autoComplete="new-password" />
        <FormMessage state={state} />
        <PrimaryButton pendingLabel="Saving…">Save and sign in</PrimaryButton>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        Link not working?{" "}
        <Link href={`/auth/forgot-password?portal=${portal}`} className="font-semibold text-[#a7222d] underline-offset-2 hover:underline">
          Request a new one
        </Link>
      </p>
    </>
  );
}
