import { AuthGate } from "@/features/auth/components/auth-gate";
import { DashboardPage } from "@/features/dashboard/components/dashboard-page";

export default function DashboardRoute() {
  return (
    <AuthGate requireAuth>
      <DashboardPage />
    </AuthGate>
  );
}
