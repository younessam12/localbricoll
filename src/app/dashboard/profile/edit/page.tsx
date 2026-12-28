import { getCurrentUser } from "@/lib/auth";
import { EditProfileClient } from "@/components/dashboard/EditProfileClient";

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const user = (await getCurrentUser())!;
  return <EditProfileClient user={{ name: user.name, phone: user.phone, city: user.city, bio: user.bio, role: user.role, avatarUrl: user.avatarUrl }} />;
}
