import { AuthGate } from "@/features/auth/components/auth-gate";
import { MovementsPage } from "@/features/movements/components/movements-page";

export default function IncomesRoute() {
  return (
    <AuthGate requireAuth>
      <MovementsPage type="INCOME" />
    </AuthGate>
  );
}
