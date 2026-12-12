import { AuthGate } from "@/features/auth/components/auth-gate";
import { AccountsPage } from "@/features/accounts/components/accounts-page";

export default function AccountsRoute() {
  return (
    <AuthGate requireAuth>
      <AccountsPage />
    </AuthGate>
  );
}
