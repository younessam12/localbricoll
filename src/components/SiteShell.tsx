import { HomeNavigation } from "./MarketHomepage";
import { PublicProfileNavbar } from "./PublicProfileNavbar";
import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadCount, getUnreadNotificationsCount } from "@/lib/data";

export async function SiteShell({ children, publicProfile = false, home = false }: { children: ReactNode; publicProfile?: boolean; home?: boolean }) {
  const user = await getCurrentUser();
  const [unread, notificationUnread] = user ? await Promise.all([getUnreadCount(user.id), getUnreadNotificationsCount(user.id)]) : [0, 0];
  return (
    <div className="flex min-h-screen flex-col">
      {home ? <HomeNavigation signedIn={!!user}/> : publicProfile ? <PublicProfileNavbar user={user ? { id: user.id, name: user.name, avatarUrl: user.avatarUrl } : null} unread={unread} notificationUnread={notificationUnread}/> : <Navbar
        user={
          user
            ? {
                id: user.id,
                name: user.name,
                avatarUrl: user.avatarUrl,
                role: user.role,
                isAdmin: user.isAdmin,
                verificationStatus: user.verificationStatus,
                identityStatus: user.identityStatus,
              }
            : null
        }
        unread={unread}
        notificationUnread={notificationUnread}
      />}
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}


