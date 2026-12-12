import { AuthGate } from "@/features/auth/components/auth-gate";
import { AuthShell } from "@/features/auth/components/auth-shell";

export default function LoginPage() {
  return (
    <AuthGate requireAuth={false}>
      <AuthShell />
    </AuthGate>
  );
}
