import { AuthGate } from "@/features/auth/components/auth-gate";
import { SettingsPage } from "@/features/settings/components/settings-page";

export default function SettingsRoute() {
  return (
    <AuthGate requireAuth>
      <SettingsPage />
    </AuthGate>
  );
}
