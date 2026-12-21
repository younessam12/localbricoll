import { PageHeader } from "@/components/ui";
import { MessagesClient } from "@/components/dashboard/MessagesClient";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = (await getCurrentUser())!;
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="الرسائل" description="هضر مع مول المعدة ولا مع المكتري مباشرة" />
      <MessagesClient meId={user.id} />
    </div>
  );
}
