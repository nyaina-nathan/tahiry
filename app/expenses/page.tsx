import { AuthGate } from "@/features/auth/components/auth-gate";
import { MovementsPage } from "@/features/movements/components/movements-page";

export default function ExpensesRoute() {
  return (
    <AuthGate requireAuth>
      <MovementsPage type="EXPENSE" />
    </AuthGate>
  );
}
