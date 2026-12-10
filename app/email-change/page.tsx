import { EmailChangeResultScreen } from "@/features/auth/components/email-change-result-screen";

type EmailChangePageProps = {
  searchParams: Promise<{ emailChangeSuccess?: string | string[] }>;
};

export default async function EmailChangePage({
  searchParams,
}: EmailChangePageProps) {
  const { emailChangeSuccess } = await searchParams;

  return <EmailChangeResultScreen success={emailChangeSuccess === "true"} />;
}
