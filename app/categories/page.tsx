import { AuthGate } from "@/features/auth/components/auth-gate";
import { CategoriesPage } from "@/features/categories/components/categories-page";

export default function CategoriesRoute() {
  return (
    <AuthGate requireAuth>
      <CategoriesPage />
    </AuthGate>
  );
}
