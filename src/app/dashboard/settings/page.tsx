import { getCurrentUser } from "@/lib/auth";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = (await getCurrentUser())!;
  return <SettingsClient user={{ id: user.id, name: user.name, phone: user.phone, city: user.city, identityStatus: user.identityStatus }} />;
}
