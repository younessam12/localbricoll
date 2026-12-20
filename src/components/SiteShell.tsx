import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadCount } from "@/lib/data";

export async function SiteShell({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const unread = user ? await getUnreadCount(user.id) : 0;
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        user={
          user
            ? {
                id: user.id,
                name: user.name,
                avatarUrl: user.avatarUrl,
                role: user.role,
                isAdmin: user.isAdmin,
                verificationStatus: user.verificationStatus,
              }
            : null
        }
        unread={unread}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
