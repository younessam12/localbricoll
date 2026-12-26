"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  BadgeCheck,
  Ban,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  MessagesSquare,
  Package,
  Palette,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatedCounter } from "@/components/Motion";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import type { SiteConfigData } from "@/lib/site-config-shared";
import { MarketingManager } from "@/components/admin/MarketingManager";
import { cn, formatDate, formatMad, timeAgo } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

export type AdminDashboardData = {
  adminEmail: string;
  siteConfig: SiteConfigData;
  stats: {
    totalUsers: number;
    verifiedUsers: number;
    pendingUsers: number;
    totalEquipment: number;
    totalBookings: number;
    totalMessages: number;
    totalVisits: number;
    todayVisits: number;
    onlineUsers: number;
  };
  chartSeries: Array<{
    label: string;
    users: number;
    equipment: number;
    bookings: number;
  }>;
  activityLogs: Array<{
    id: string;
    eventType: string;
    path: string | null;
    userId: string | null;
    userName: string | null;
    userEmail: string | null;
    ip: string | null;
    userAgent: string | null;
    meta: string | null;
    createdAt: string;
  }>;
  verifications: Array<{
    id: string;
    userId: string;
    documentType: string;
    idFrontImage: string;
    idBackImage: string | null;
    selfieImage: string;
    status: string;
    rejectionReason: string | null;
    createdAt: string;
    user: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      city: string | null;
      role: string;
      verificationStatus: string;
    };
  }>;
  equipmentList: Array<{
    id: string;
    title: string;
    category: string;
    city: string;
    priceDay: number;
    status: string;
    featured: boolean;
    views: number;
    image: string | null;
    createdAt: string;
    ownerName: string;
    ownerEmail: string;
    ownerVerified: boolean;
  }>;
  bookingsList: Array<{
    id: string;
    equipmentTitle: string;
    renterName: string;
    renterEmail: string;
    ownerName: string;
    startDate: string;
    endDate: string;
    days: number;
    total: number;
    status: string;
    createdAt: string;
  }>;
  messagesList: Array<{
    id: string;
    senderName: string;
    senderEmail: string;
    receiverName: string;
    receiverEmail: string;
    equipmentTitle: string | null;
    content: string;
    read: boolean;
    createdAt: string;
  }>;
  usersList: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    city: string | null;
    role: string;
    plan: string;
    isBlocked: boolean;
    verificationStatus: string;
    lastSeenAt: string | null;
    createdAt: string;
    listingsCount: number;
    bookingsCount: number;
  }>;
};

type TabId =
  | "overview"
  | "activity"
  | "verifications"
  | "users"
  | "equipment"
  | "bookings"
  | "messages"
  | "ads"
  | "branding"
  | "settings";

function compressImage(file: File, maxDim = 600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const result = String(reader.result || "");
      if (file.type === "image/svg+xml") {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("img_error"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const r = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * r);
          height = Math.round(height * r);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/png", 0.9));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPanelClient({ initialData }: { initialData: AdminDashboardData }) {
  const { lang } = useLang();
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Verification filters & modal state
  const [verifFilter, setVerifFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [zoomImg, setZoomImg] = useState<{ src: string; title: string } | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: string; userName: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Activity filter
  const [eventFilter, setEventFilter] = useState<string>("all");

  // Site Branding & Logo state
  const [siteForm, setSiteForm] = useState<SiteConfigData>(initialData.siteConfig);
  const [savingBrand, setSavingBrand] = useState(false);
  const [brandMsg, setBrandMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Admin Credentials state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState(initialData.adminEmail);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const pendingVerifications = useMemo(
    () => data.verifications.filter((v) => v.status === "pending"),
    [data.verifications]
  );

  const filteredVerifications = useMemo(() => {
    if (verifFilter === "all") return data.verifications;
    return data.verifications.filter((v) => v.status === verifFilter);
  }, [data.verifications, verifFilter]);

  const filteredLogs = useMemo(() => {
    if (eventFilter === "all") return data.activityLogs;
    return data.activityLogs.filter((l) => l.eventType === eventFilter);
  }, [data.activityLogs, eventFilter]);

  async function handleVerificationAction(id: string, userId: string, action: "approve" | "reject", reason?: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/verifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, rejectionReason: reason }),
      });
      if (res.ok) {
        const nextUserStatus = action === "approve" ? "verified" : "rejected";
        const nextVerifStatus = action === "approve" ? "approved" : "rejected";
        setData((prev) => {
          const updatedVerifs = prev.verifications.map((v) =>
            v.id === id
              ? {
                  ...v,
                  status: nextVerifStatus,
                  rejectionReason: action === "reject" ? reason || "Documents unclear" : null,
                  user: { ...v.user, verificationStatus: nextUserStatus },
                }
              : v
          );
          const updatedUsers = prev.usersList.map((u) =>
            u.id === userId ? { ...u, verificationStatus: nextUserStatus } : u
          );
          const targetEmail = prev.verifications.find((v) => v.id === id)?.user.email;
          const updatedEq = prev.equipmentList.map((eq) =>
            eq.ownerEmail === targetEmail ? { ...eq, ownerVerified: action === "approve" } : eq
          );
          return {
            ...prev,
            verifications: updatedVerifs,
            usersList: updatedUsers,
            equipmentList: updatedEq,
            stats: {
              ...prev.stats,
              verifiedUsers: updatedUsers.filter((u) => u.verificationStatus === "verified").length,
              pendingUsers: updatedUsers.filter((u) => u.verificationStatus === "pending").length,
            },
          };
        });
        setRejectModal(null);
        setRejectReason("");
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function toggleUserVerificationBadge(userId: string, currentlyVerified: boolean) {
    setBusyId(`badge-${userId}`);
    try {
      const action = currentlyVerified ? "unverify" : "verify";
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const nextStatus = currentlyVerified ? "unverified" : "verified";
        setData((prev) => {
          const updatedUsers = prev.usersList.map((u) =>
            u.id === userId ? { ...u, verificationStatus: nextStatus } : u
          );
          const targetEmail = prev.usersList.find((u) => u.id === userId)?.email;
          const updatedEq = prev.equipmentList.map((eq) =>
            eq.ownerEmail === targetEmail ? { ...eq, ownerVerified: !currentlyVerified } : eq
          );
          return {
            ...prev,
            usersList: updatedUsers,
            equipmentList: updatedEq,
            stats: {
              ...prev.stats,
              verifiedUsers: updatedUsers.filter((u) => u.verificationStatus === "verified").length,
              pendingUsers: updatedUsers.filter((u) => u.verificationStatus === "pending").length,
            },
          };
        });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function toggleUserBlock(userId: string, currentlyBlocked: boolean) {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: currentlyBlocked ? "unblock" : "block" }),
      });
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          usersList: prev.usersList.map((u) =>
            u.id === userId ? { ...u, isBlocked: !currentlyBlocked } : u
          ),
        }));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function updateEquipment(id: string, patch: { status?: string; featured?: boolean }) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/equipment/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          equipmentList: prev.equipmentList.map((e) =>
            e.id === id
              ? {
                  ...e,
                  status: patch.status ?? e.status,
                  featured: patch.featured ?? e.featured,
                }
              : e
          ),
        }));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteEquipment(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/equipment/${id}`, { method: "DELETE" });
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          equipmentList: prev.equipmentList.filter((e) => e.id !== id),
          stats: { ...prev.stats, totalEquipment: Math.max(0, prev.stats.totalEquipment - 1) },
        }));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function saveBrandingSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingBrand(true);
    setBrandMsg(null);
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(siteForm),
      });
      const out = await res.json().catch(() => ({}));
      setSavingBrand(false);
      if (!res.ok) {
        setBrandMsg({ type: "err", text: out.error ?? "Failed to update site branding." });
        return;
      }
      setSiteForm(out.config);
      setData((prev) => ({ ...prev, siteConfig: out.config }));
      setBrandMsg({ type: "ok", text: "Logo & site branding updated across the entire website!" });
      router.refresh();
    } catch {
      setSavingBrand(false);
      setBrandMsg({ type: "err", text: "Network error." });
    }
  }

  async function saveAdminSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsMsg(null);
    if (newPassword && newPassword !== confirmNewPassword) {
      setSettingsMsg({ type: "err", text: "New passwords do not match." });
      return;
    }
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newEmail,
          newPassword: newPassword || undefined,
        }),
      });
      const out = await res.json().catch(() => ({}));
      setSavingSettings(false);
      if (!res.ok) {
        setSettingsMsg({ type: "err", text: out.error ?? "Failed to update settings." });
        return;
      }
      setData((prev) => ({ ...prev, adminEmail: out.email }));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setSettingsMsg({
        type: "ok",
        text: "Saved! Your new email and password are active immediately for admin login.",
      });
      router.refresh();
    } catch {
      setSavingSettings(false);
      setSettingsMsg({ type: "err", text: "Network error." });
    }
  }

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    window.location.assign("/admin-access");
  }

  const navItems: Array<{ id: TabId; label: string; icon: React.ElementType; badge?: number }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "activity", label: "Live Visitors & Logs", icon: Globe, badge: data.stats.onlineUsers },
    { id: "verifications", label: "ID Verifications", icon: UserCheck, badge: pendingVerifications.length },
    { id: "users", label: "Users & Badges", icon: Users, badge: data.stats.totalUsers },
    { id: "equipment", label: "Equipment", icon: Package, badge: data.stats.totalEquipment },
    { id: "bookings", label: "Bookings", icon: CalendarCheck2, badge: data.stats.totalBookings },
    { id: "messages", label: "Messages", icon: MessagesSquare, badge: data.stats.totalMessages },
    { id: "ads", label: "Publicités / Bannières", icon: Megaphone },
    { id: "branding", label: "Logo & Site Branding", icon: Palette },
    { id: "settings", label: "Owner Credentials", icon: Settings },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0c0c0f]">
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            {data.siteConfig.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.siteConfig.logoUrl} alt="Logo" className="h-full w-full object-contain p-1" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="text-sm font-black tracking-tight text-white">{data.siteConfig.siteName}</p>
            <p className="text-[11px] font-medium text-emerald-400">Owner Command Center</p>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-all duration-200",
                active
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              )}
            >
              <item.icon className={cn("h-4.5 w-4.5", active ? "text-emerald-400" : "text-zinc-500")} width={18} height={18} />
              <span className="flex-1">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-black",
                    item.id === "verifications"
                      ? "bg-amber-500 text-zinc-950"
                      : item.id === "activity"
                        ? "bg-emerald-500 text-zinc-950"
                        : active
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-zinc-800 text-zinc-400"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-zinc-800/80 p-4">
        <div className="mb-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Private Owner</p>
          <p className="mt-0.5 truncate text-xs font-bold text-zinc-200">{data.adminEmail}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 py-2.5 text-xs font-extrabold text-rose-300 transition hover:bg-rose-500/20"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div dir="ltr" className="min-h-screen bg-[#09090b] text-zinc-100 animate-page-enter">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-68 border-r border-zinc-800/80 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-72 border-r border-zinc-800">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-68">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800/80 bg-[#09090b]/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              <h1 className="text-sm font-black uppercase tracking-wider text-zinc-100">
                {navItems.find((i) => i.id === tab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {pendingVerifications.length > 0 && tab !== "verifications" && (
              <button
                onClick={() => setTab("verifications")}
                className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/20"
              >
                <Clock className="h-3.5 w-3.5" />
                {pendingVerifications.length} pending ID
              </button>
            )}
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-300 transition hover:border-zinc-700 hover:text-white"
              title="Refresh live data"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-bold text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              View Live Site
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          {/* ───────────── OVERVIEW TAB ───────────── */}
          {tab === "overview" && (
            <div className="space-y-6 animate-fade-up">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <DarkKpi
                  icon={<Globe className="h-5 w-5 text-cyan-400" />}
                  label="Visits Today / Total"
                  value={data.stats.todayVisits}
                  sub={`${data.stats.totalVisits} total · ${data.stats.onlineUsers} active now`}
                  accent="from-cyan-500/20 to-cyan-500/5 border-cyan-500/20"
                />
                <DarkKpi
                  icon={<Users className="h-5 w-5 text-sky-400" />}
                  label="Total Users"
                  value={data.stats.totalUsers}
                  sub={`${data.stats.verifiedUsers} verified with green badge`}
                  accent="from-sky-500/20 to-sky-500/5 border-sky-500/20"
                />
                <DarkKpi
                  icon={<Clock className="h-5 w-5 text-amber-400" />}
                  label="Pending Verifications"
                  value={data.stats.pendingUsers}
                  sub="Waiting for your approval"
                  accent="from-amber-500/20 to-amber-500/5 border-amber-500/20"
                />
                <DarkKpi
                  icon={<Package className="h-5 w-5 text-violet-400" />}
                  label="Equipment & Bookings"
                  value={data.stats.totalEquipment}
                  sub={`${data.stats.totalBookings} bookings · ${data.stats.totalMessages} msgs`}
                  accent="from-violet-500/20 to-violet-500/5 border-violet-500/20"
                />
              </div>

              {/* Animated Charts */}
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-6 lg:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="flex items-center gap-2 text-sm font-black text-white">
                        <Activity className="h-4 w-4 text-emerald-400" /> Platform Growth (Last 6 Months)
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500">Users, equipment listings & bookings</p>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.chartSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="adminUsersGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="adminBookGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="label" tick={{ fill: "#71717a", fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: "12px",
                            fontSize: "12px",
                            color: "#fff",
                          }}
                        />
                        <Area type="monotone" dataKey="users" name="New Users" stroke="#10b981" strokeWidth={2.5} fill="url(#adminUsersGrad)" />
                        <Area type="monotone" dataKey="bookings" name="Bookings" stroke="#f59e0b" strokeWidth={2} fill="url(#adminBookGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-6">
                  <h2 className="mb-4 text-sm font-black text-white">Listings & Bookings</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.chartSeries} margin={{ top: 10, right: 6, left: -24, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="label" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: "12px",
                            fontSize: "12px",
                            color: "#fff",
                          }}
                        />
                        <Bar dataKey="equipment" name="Equipment" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="bookings" name="Bookings" fill="#10b981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Recent Live Visitors */}
                <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-black text-white">Live Site Visitors & Events</h2>
                    <button onClick={() => setTab("activity")} className="text-xs font-bold text-emerald-400 hover:underline">
                      View All →
                    </button>
                  </div>
                  {data.activityLogs.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 py-8 text-center text-xs text-zinc-500">
                      No activity logged yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {data.activityLogs.slice(0, 6).map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <EventPill type={log.eventType} />
                              <span className="truncate font-bold text-white">{log.userName || "Guest"}</span>
                              {log.path && <span className="truncate text-[11px] text-zinc-400">{log.path}</span>}
                            </div>
                            {log.meta && <p className="mt-0.5 truncate text-[11px] text-zinc-500">{log.meta}</p>}
                          </div>
                          <span className="shrink-0 text-[10px] text-zinc-500">{timeAgo(log.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pending Verifications Preview */}
                <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-black text-white">
                      Pending Identity Verifications ({pendingVerifications.length})
                    </h2>
                    <button
                      onClick={() => setTab("verifications")}
                      className="text-xs font-bold text-emerald-400 hover:underline"
                    >
                      Open Queue →
                    </button>
                  </div>
                  {pendingVerifications.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 py-8 text-center text-xs text-zinc-500">
                      No pending verifications right now.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingVerifications.slice(0, 4).map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-black text-white">{v.user.name}</p>
                            <p className="truncate text-xs text-zinc-400">{v.user.email}</p>
                          </div>
                          <button
                            onClick={() => {
                              setVerifFilter("pending");
                              setTab("verifications");
                            }}
                            className="shrink-0 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-zinc-950 hover:bg-emerald-400"
                          >
                            Review ID
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ───────────── LIVE VISITORS & ACTIVITY LOGS TAB ───────────── */}
          {tab === "activity" && (
            <div className="space-y-5 animate-fade-up">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "all", label: "All Events" },
                  { id: "visit", label: "Page Visits" },
                  { id: "signup", label: "Signups" },
                  { id: "login", label: "Logins" },
                  { id: "verify_submit", label: "ID Uploads" },
                  { id: "verify_approved", label: "Approvals" },
                  { id: "badge_granted", label: "Badge Grants" },
                  { id: "equipment_created", label: "New Equipment" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setEventFilter(f.id)}
                    className={cn(
                      "rounded-xl border px-3.5 py-2 text-xs font-extrabold transition",
                      eventFilter === f.id
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
                {filteredLogs.length === 0 ? (
                  <div className="py-16 text-center text-sm text-zinc-500">No events in this filter yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400">
                        <tr>
                          <th className="px-4 py-3 font-bold">Event</th>
                          <th className="px-4 py-3 font-bold">Visitor / User</th>
                          <th className="px-4 py-3 font-bold">Page / Details</th>
                          <th className="px-4 py-3 font-bold">IP / Device</th>
                          <th className="px-4 py-3 font-bold">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/70">
                        {filteredLogs.map((l) => (
                          <tr key={l.id} className="hover:bg-zinc-900/80">
                            <td className="px-4 py-3">
                              <EventPill type={l.eventType} />
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-bold text-white">{l.userName || "Guest Visitor"}</p>
                              <p className="text-[11px] text-zinc-500">{l.userEmail || "Anonymous"}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-mono text-zinc-200">{l.path || "—"}</p>
                              {l.meta && <p className="text-[11px] text-zinc-400">{l.meta}</p>}
                            </td>
                            <td className="max-w-xs truncate px-4 py-3 text-[11px] text-zinc-500">
                              <span className="text-zinc-300">{l.ip || "—"}</span>
                              {l.userAgent && <span className="block truncate">{l.userAgent}</span>}
                            </td>
                            <td className="px-4 py-3 text-zinc-400">{formatDate(l.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ───────────── VERIFICATIONS TAB ───────────── */}
          {tab === "verifications" && (
            <div className="space-y-6 animate-fade-up">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "pending", label: "Pending", count: data.verifications.filter((v) => v.status === "pending").length },
                    { id: "approved", label: "Approved", count: data.verifications.filter((v) => v.status === "approved").length },
                    { id: "rejected", label: "Rejected", count: data.verifications.filter((v) => v.status === "rejected").length },
                    { id: "all", label: "All", count: data.verifications.length },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setVerifFilter(t.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition",
                      verifFilter === t.id
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white"
                    )}
                  >
                    <span>{t.label}</span>
                    <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300">{t.count}</span>
                  </button>
                ))}
              </div>

              {filteredVerifications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 py-16 text-center text-sm text-zinc-500">
                  No verification submissions in this tab.
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredVerifications.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-6 transition hover:border-zinc-700"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-black text-white">{v.user.name}</h3>
                            {v.user.verificationStatus === "verified" && <VerifiedBadge size={24} />}
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase",
                                v.status === "approved"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : v.status === "pending"
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "bg-rose-500/15 text-rose-300"
                              )}
                            >
                              {v.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400">
                            {v.user.email} · {v.user.phone || "No phone"} · {v.user.city || "Morocco"} ·{" "}
                            {formatDate(v.createdAt)}
                          </p>
                        </div>

                        {v.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              disabled={busyId === v.id}
                              onClick={() => handleVerificationAction(v.id, v.userId, "approve")}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-zinc-950 transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:opacity-50"
                            >
                              {busyId === v.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4" />
                              )}
                              Approve & Grant Green Badge
                            </button>
                            <button
                              disabled={busyId === v.id}
                              onClick={() => {
                                setRejectModal({ id: v.id, userName: v.user.name });
                                setRejectReason("");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-black text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                            >
                              <XCircle className="h-4 w-4" /> Reject
                            </button>
                          </div>
                        )}
                      </div>

                      {v.rejectionReason && (
                        <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-300">
                          Rejection reason: {v.rejectionReason}
                        </div>
                      )}

                      <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <DarkPhotoCard
                          label="Front of CIN / ID"
                          src={v.idFrontImage}
                          onZoom={() => setZoomImg({ src: v.idFrontImage, title: `${v.user.name} — Front ID` })}
                        />
                        {v.idBackImage ? (
                          <DarkPhotoCard
                            label="Back of CIN / ID"
                            src={v.idBackImage}
                            onZoom={() => setZoomImg({ src: v.idBackImage!, title: `${v.user.name} — Back ID` })}
                          />
                        ) : (
                          <div className="flex items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 text-xs text-zinc-500">
                            No Back Image (Passport)
                          </div>
                        )}
                        <DarkPhotoCard
                          label="Selfie Photo"
                          src={v.selfieImage}
                          onZoom={() => setZoomImg({ src: v.selfieImage, title: `${v.user.name} — Selfie` })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ───────────── USERS & BADGES TAB ───────────── */}
          {tab === "users" && (
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 animate-fade-up">
              {data.usersList.length === 0 ? (
                <div className="py-16 text-center text-sm text-zinc-500">No registered users yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400">
                      <tr>
                        <th className="px-4 py-3 font-bold">User</th>
                        <th className="px-4 py-3 font-bold">City / Phone</th>
                        <th className="px-4 py-3 font-bold">Last Active</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Green Badge & Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {data.usersList.map((u) => {
                        const isVerified = u.verificationStatus === "verified";
                        const isOnline =
                          u.lastSeenAt && Date.now() - new Date(u.lastSeenAt).getTime() < 5 * 60 * 1000;
                        return (
                          <tr key={u.id} className="hover:bg-zinc-900/80">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5 font-bold text-white">
                                <span>{u.name}</span>
                                {isVerified && <VerifiedBadge size={24} />}
                              </div>
                              <span className="text-[11px] text-zinc-400">{u.email}</span>
                            </td>
                            <td className="px-4 py-3 text-zinc-400">
                              {u.city || "—"} · {u.phone || "—"}
                              <span className="block text-[10px] text-zinc-500">
                                {u.listingsCount} listings · {u.bookingsCount} bookings
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {isOnline ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online now
                                </span>
                              ) : (
                                <span className="text-zinc-400">
                                  {u.lastSeenAt ? timeAgo(u.lastSeenAt) : "Never"}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                                  isVerified
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : u.verificationStatus === "pending"
                                      ? "bg-amber-500/15 text-amber-300"
                                      : u.verificationStatus === "rejected"
                                        ? "bg-rose-500/15 text-rose-300"
                                        : "bg-zinc-800 text-zinc-400"
                                )}
                              >
                                {u.verificationStatus}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  disabled={busyId === `badge-${u.id}`}
                                  onClick={() => toggleUserVerificationBadge(u.id, isVerified)}
                                  className={cn(
                                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition",
                                    isVerified
                                      ? "border border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                      : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                                  )}
                                >
                                  <BadgeCheck className="h-3.5 w-3.5" />
                                  {isVerified ? "Revoke Badge" : "Give Green Badge"}
                                </button>
                                <button
                                  disabled={busyId === u.id}
                                  onClick={() => toggleUserBlock(u.id, u.isBlocked)}
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition",
                                    u.isBlocked
                                      ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                                      : "bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                                  )}
                                >
                                  <Ban className="h-3 w-3" />
                                  {u.isBlocked ? "Unblock" : "Block"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ───────────── EQUIPMENT TAB ───────────── */}
          {tab === "equipment" && (
            <div className="space-y-4 animate-fade-up">
              {data.equipmentList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 py-16 text-center text-sm text-zinc-500">
                  No equipment listings yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.equipmentList.map((eqItem) => (
                    <div
                      key={eqItem.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
                    >
                      <div className="flex gap-4">
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                          {eqItem.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={eqItem.image} alt={eqItem.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-zinc-600">No Img</div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                                eqItem.status === "active"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : eqItem.status === "pending"
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "bg-rose-500/15 text-rose-300"
                              )}
                            >
                              {eqItem.status}
                            </span>
                            {eqItem.featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                <Sparkles className="h-3 w-3" /> Featured
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 truncate text-sm font-black text-white">{eqItem.title}</h3>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                            <span>{eqItem.ownerName}</span>
                            {eqItem.ownerVerified && <VerifiedBadge size={22} />}
                            <span>· {eqItem.city}</span>
                          </p>
                          <p className="mt-1 text-xs font-extrabold text-emerald-400">
                            {formatMad(eqItem.priceDay, lang)} / {lang === "ar" ? "نهار" : lang === "fr" ? "jour" : "day"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 border-t border-zinc-800 pt-3">
                        {eqItem.status !== "active" && (
                          <button
                            disabled={busyId === eqItem.id}
                            onClick={() => updateEquipment(eqItem.id, { status: "active" })}
                            className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                          >
                            Approve
                          </button>
                        )}
                        {eqItem.status !== "rejected" && (
                          <button
                            disabled={busyId === eqItem.id}
                            onClick={() => updateEquipment(eqItem.id, { status: "rejected" })}
                            className="rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          disabled={busyId === eqItem.id}
                          onClick={() => updateEquipment(eqItem.id, { featured: !eqItem.featured })}
                          className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-zinc-700"
                        >
                          {eqItem.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          disabled={busyId === eqItem.id}
                          onClick={() => deleteEquipment(eqItem.id)}
                          className="ml-auto inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ───────────── BOOKINGS TAB ───────────── */}
          {tab === "bookings" && (
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 animate-fade-up">
              {data.bookingsList.length === 0 ? (
                <div className="py-16 text-center text-sm text-zinc-500">No bookings yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400">
                      <tr>
                        <th className="px-4 py-3 font-bold">Equipment</th>
                        <th className="px-4 py-3 font-bold">Renter</th>
                        <th className="px-4 py-3 font-bold">Owner</th>
                        <th className="px-4 py-3 font-bold">Dates</th>
                        <th className="px-4 py-3 font-bold">Total</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {data.bookingsList.map((b) => (
                        <tr key={b.id} className="hover:bg-zinc-900/80">
                          <td className="px-4 py-3 font-bold text-white">{b.equipmentTitle}</td>
                          <td className="px-4 py-3 text-zinc-300">
                            {b.renterName}
                            <span className="block text-[10px] text-zinc-500">{b.renterEmail}</span>
                          </td>
                          <td className="px-4 py-3 text-zinc-300">{b.ownerName}</td>
                          <td className="px-4 py-3 text-zinc-400">
                            {b.startDate} → {b.endDate} ({b.days}d)
                          </td>
                          <td className="px-4 py-3 font-extrabold text-emerald-400">{formatMad(b.total, lang)}</td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-[10px] font-bold uppercase text-zinc-200">
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ───────────── MESSAGES TAB ───────────── */}
          {tab === "messages" && (
            <div className="space-y-3 animate-fade-up">
              {data.messagesList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 py-16 text-center text-sm text-zinc-500">
                  No messages exchanged yet.
                </div>
              ) : (
                data.messagesList.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-bold text-white">
                        <span className="text-emerald-400">{m.senderName}</span>
                        <span className="mx-2 text-zinc-500">→</span>
                        <span className="text-sky-400">{m.receiverName}</span>
                        {m.equipmentTitle && (
                          <span className="ml-2 rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300">
                            {m.equipmentTitle}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-500">{formatDate(m.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-sm text-zinc-300">{m.content}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ───────────── LOGO & SITE BRANDING TAB ───────────── */}
          {tab === "ads" && <MarketingManager initialConfig={data.siteConfig} />}

          {tab === "branding" && (
            <div className="mx-auto max-w-2xl animate-fade-up">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Palette className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white">Logo & Site Branding</h2>
                    <p className="text-xs text-zinc-400">
                      Customize your website logo, brand name, tagline, hero image, and contact information.
                    </p>
                  </div>
                </div>

                {brandMsg && (
                  <div
                    className={cn(
                      "mb-5 rounded-xl border px-4 py-3 text-xs font-bold",
                      brandMsg.type === "ok"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    )}
                  >
                    {brandMsg.text}
                  </div>
                )}

                <form onSubmit={saveBrandingSettings} className="space-y-5">
                  {/* Live Logo Preview + Upload */}
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                    <p className="mb-3 text-xs font-bold text-zinc-300">Site Logo (Navbar, Footer & Auth Pages)</p>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 text-zinc-900">
                        {siteForm.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={siteForm.logoUrl} alt="Logo preview" className="h-9 w-9 rounded-lg object-contain" />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14432f] text-sm font-black text-white">
                            R
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-black leading-none">{siteForm.siteName || "RENTIX.MA"}</p>
                          <p className="mt-0.5 text-[10px] font-bold text-stone-500">
                            {siteForm.tagline || "MATÉRIEL & CHANTIER"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-zinc-950 transition hover:bg-emerald-400">
                          <ImagePlus className="h-4 w-4" /> Upload Logo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const dataUrl = await compressImage(f, 512);
                              setSiteForm((prev) => ({ ...prev, logoUrl: dataUrl }));
                            }}
                          />
                        </label>
                        {siteForm.logoUrl && (
                          <button
                            type="button"
                            onClick={() => setSiteForm((prev) => ({ ...prev, logoUrl: null }))}
                            className="rounded-xl border border-zinc-700 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-800"
                          >
                            Reset Default
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      value={siteForm.logoUrl?.startsWith("data:") ? "Custom logo uploaded" : siteForm.logoUrl ?? ""}
                      readOnly={Boolean(siteForm.logoUrl?.startsWith("data:"))}
                      onChange={(e) => setSiteForm((prev) => ({ ...prev, logoUrl: e.target.value || null }))}
                      placeholder="Or paste logo image URL (https://...)"
                      className="mt-3 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-zinc-300">Site Name</label>
                      <input
                        required
                        value={siteForm.siteName}
                        onChange={(e) => setSiteForm((p) => ({ ...p, siteName: e.target.value }))}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-zinc-300">Tagline</label>
                      <input
                        required
                        value={siteForm.tagline}
                        onChange={(e) => setSiteForm((p) => ({ ...p, tagline: e.target.value }))}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-zinc-300">
                      Hero Background Photo URL (leave empty for default Unsplash)
                    </label>
                    <input
                      value={siteForm.heroPhotoUrl ?? ""}
                      onChange={(e) => setSiteForm((p) => ({ ...p, heroPhotoUrl: e.target.value || null }))}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-zinc-300">Contact Phone</label>
                      <input
                        value={siteForm.contactPhone}
                        onChange={(e) => setSiteForm((p) => ({ ...p, contactPhone: e.target.value }))}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-zinc-300">Contact Email</label>
                      <input
                        value={siteForm.contactEmail}
                        onChange={(e) => setSiteForm((p) => ({ ...p, contactEmail: e.target.value }))}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-zinc-300">City</label>
                      <input
                        value={siteForm.contactCity}
                        onChange={(e) => setSiteForm((p) => ({ ...p, contactCity: e.target.value }))}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                    <p className="text-xs font-black text-zinc-200">Subscription Plan Prices (MAD)</p>
                    <p className="mt-1 text-[11px] text-zinc-500">These prices appear on /pricing. No AED or other currency.</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {(["1", "3", "6", "12"] as const).map((months) => (
                        <label key={months} className="text-xs font-bold text-zinc-300">
                          {months} {months === "1" ? "month" : "months"}
                          <div className="mt-1.5 flex rounded-xl border border-zinc-800 bg-zinc-900">
                            <input
                              type="number"
                              min="1"
                              max="100000"
                              required
                              value={siteForm.planPrices[months]}
                              onChange={(e) => setSiteForm((prev) => ({
                                ...prev,
                                planPrices: { ...prev.planPrices, [months]: Number(e.target.value) },
                              }))}
                              className="min-w-0 flex-1 rounded-xl bg-transparent px-3 py-2.5 text-sm text-white outline-none"
                            />
                            <span className="grid place-items-center px-2 text-[10px] text-zinc-500">MAD</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    disabled={savingBrand}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-black text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {savingBrand ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Logo & Site Settings"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ───────────── ADMIN CREDENTIALS TAB ───────────── */}
          {tab === "settings" && (
            <div className="mx-auto max-w-xl animate-fade-up">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Settings className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white">Owner Admin Credentials</h2>
                    <p className="text-xs text-zinc-400">
                      Change your private admin email and password directly. Takes effect immediately.
                    </p>
                  </div>
                </div>

                {settingsMsg && (
                  <div
                    className={cn(
                      "mb-5 rounded-xl border px-4 py-3 text-xs font-bold",
                      settingsMsg.type === "ok"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    )}
                  >
                    {settingsMsg.text}
                  </div>
                )}

                <form onSubmit={saveAdminSettings} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-zinc-300">
                      Current Admin Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPwd ? "text" : "password"}
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password to authorize"
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 pr-10 text-sm text-white outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                      >
                        {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-zinc-300">Admin Email *</label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-zinc-300">
                      New Admin Password (leave blank to keep current)
                    </label>
                    <input
                      type={showPwd ? "text" : "password"}
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  {newPassword && (
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-zinc-300">
                        Confirm New Password
                      </label>
                      <input
                        type={showPwd ? "text" : "password"}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}

                  <button
                    disabled={savingSettings}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-black text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {savingSettings ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Save New Email & Password"
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Image Zoom Lightbox */}
      {zoomImg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
              <p className="text-sm font-black text-white">{zoomImg.title}</p>
              <button
                onClick={() => setZoomImg(null)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={zoomImg.src} alt={zoomImg.title} className="max-h-[75vh] w-full rounded-xl object-contain" />
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-black text-white">Reject Verification — {rejectModal.userName}</h3>
            <p className="mt-1 text-xs text-zinc-400">Provide a clear reason so the user can re-upload.</p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Back of CIN card is blurry, please retake."
              className="mt-4 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-white outline-none focus:border-rose-500"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRejectModal(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                disabled={busyId === rejectModal.id}
                onClick={() => {
                  const row = data.verifications.find((v) => v.id === rejectModal.id);
                  if (row) handleVerificationAction(row.id, row.userId, "reject", rejectReason);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-black text-white hover:bg-rose-500"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EventPill({ type }: { type: string }) {
  const styles: Record<string, string> = {
    visit: "bg-zinc-800 text-zinc-300",
    signup: "bg-sky-500/15 text-sky-300",
    login: "bg-indigo-500/15 text-indigo-300",
    verify_submit: "bg-amber-500/15 text-amber-300",
    verify_approved: "bg-emerald-500/15 text-emerald-300",
    badge_granted: "bg-emerald-500/20 text-emerald-300",
    badge_revoked: "bg-rose-500/15 text-rose-300",
    equipment_created: "bg-violet-500/15 text-violet-300",
    site_settings_updated: "bg-cyan-500/15 text-cyan-300",
  };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", styles[type] ?? "bg-zinc-800 text-zinc-300")}>
      {type.replace("_", " ")}
    </span>
  );
}

function DarkKpi({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub?: string;
  accent: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 transition duration-300 hover:-translate-y-1",
        accent
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-zinc-400">{label}</span>
        {icon}
      </div>
      <p className="mt-3 text-3xl font-black text-white">
        <AnimatedCounter value={value} />
      </p>
      {sub && <p className="mt-1 text-[11px] font-medium text-zinc-400">{sub}</p>}
    </div>
  );
}

function DarkPhotoCard({ label, src, onZoom }: { label: string; src: string; onZoom: () => void }) {
  return (
    <button
      type="button"
      onClick={onZoom}
      className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-left transition hover:border-emerald-500/50"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="h-44 w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
      <div className="flex items-center justify-between border-t border-zinc-800 px-3 py-2">
        <span className="text-xs font-bold text-zinc-200">{label}</span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
          <ZoomIn className="h-3 w-3" /> Zoom
        </span>
      </div>
    </button>
  );
}
