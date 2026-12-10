import Link from "next/link";
import { AuthBackground } from "@/features/auth/components/auth-background";
import { AuthHero } from "@/features/auth/components/auth-hero";
import { AuthMobileBrand } from "@/features/auth/components/auth-mobile-brand";
import { AuthSecurityNote } from "@/features/auth/components/auth-security-note";

type EmailChangeResultScreenProps = {
  success: boolean;
};

export function EmailChangeResultScreen({ success }: EmailChangeResultScreenProps) {
  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[var(--color-canvas)]">
      <AuthBackground />
      <AuthHero />

      <section className="relative flex w-full items-center justify-center px-5 py-10 sm:px-8 lg:w-[56%] lg:px-12">
        <div className="w-full max-w-[460px]">
          <AuthMobileBrand />
          <div className="mb-8">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-[var(--color-accent)]">
              Email change
            </p>
            <h1 className="font-bold text-5xl leading-none tracking-tight text-[var(--color-ink)] sm:text-6xl">
              {success ? "Email updated." : "Email not updated."}
            </h1>
          </div>

          <div className="space-y-5">
            {success ? (
              <p
                role="status"
                className="border-l-4 border-[var(--color-accent)] bg-[var(--color-surface)] px-4 py-3 text-sm leading-6 text-[var(--color-ink)]"
              >
                Your email address has been changed. Sign in with your new
                address to continue.
              </p>
            ) : (
              <p
                role="alert"
                className="border-l-4 border-[var(--color-negative)] bg-[var(--color-negative-soft)] px-4 py-3 text-sm leading-6 text-[var(--color-negative-strong)]"
              >
                We couldn’t change your email address. The confirmation link may
                be invalid or expired. Start the change again from your settings.
              </p>
            )}
            <Link
              href="/login"
              className="flex min-h-14 w-full items-center justify-between bg-[var(--color-strong)] px-5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
            >
              <span>Return to sign in</span>
              <span aria-hidden="true" className="text-xl">
                -&gt;
              </span>
            </Link>
          </div>

          <AuthSecurityNote />
        </div>
      </section>
    </main>
  );
}
