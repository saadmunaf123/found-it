
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Users,
    Package,
    Search,
    CheckCircle2,
    ClipboardList,
    Clock,
    RefreshCw,
    ShieldCheck,
    Activity,
    AlertCircle,
    ArrowUpRight,
    LogOut,
    Loader2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Auth } from "@/lib/auth";


interface DashboardStatistics {
    totalUsers?: number;
    totalItems?: number;
    activeItems?: number;
    recoveredItems?: number;
    totalClaims?: number;
    pendingClaims?: number;
    totalLostItems?: number;
    totalFoundItems?: number;
    approvedClaims?: number;
    rejectedClaims?: number;
}

interface DashboardUser {
    name?: string;
}

interface RecentDashboardItem {
    _id: string;
    title?: string;
    type?: string;
    status?: string;
    createdAt?: string;
    reportedBy?: DashboardUser | null;
}

interface RecentDashboardClaim {
    _id: string;
    status?: string;
    createdAt?: string;
    item?: { title?: string } | null;
    claimant?: DashboardUser | null;
}

interface DashboardData {
    statistics?: DashboardStatistics;
    recentItems?: RecentDashboardItem[];
    recentClaims?: RecentDashboardClaim[];
}

interface StatCard {
    title: string;
    value?: number;
    icon: LucideIcon;
    color: string;
}

interface SummaryProps {
    label: string;
    value?: number;
    color: string;
}

interface EmptyProps {
    message: string;
}

interface AdminLinkProps {
    title: string;
    description: string;
    href: string;
    icon: ReactNode;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminDashboard() {
    const router = useRouter();

    const [dashboard, setDashboard] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [authorized, setAuthorized] = useState<boolean>(false);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token = Auth.getToken();
            const user = Auth.getUser();

            if (!token || !user) {
                router.replace("/pages/loginpage");
                return;
            }

            if (user.role !== "admin") {
                router.replace("/pages/dashboardpage");
                return;
            }

            setAuthorized(true);

            const response = await fetch(
                `${API_URL}/api/admin/dashboard`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = (await response.json()) as DashboardData & { message?: string };

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load admin dashboard"
                );
            }

            setDashboard(data);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const handleLogout = () => {
        Auth.logout();
        router.replace("/pages/loginpage");
    };

    const formatDate = (date: string | undefined) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const stats = dashboard?.statistics;

    const statCards: StatCard[] = [
        {
            title: "Total Users",
            value: stats?.totalUsers,
            icon: Users,
            color: "bg-blue-50 text-blue-700",
        },
        {
            title: "Total Reports",
            value: stats?.totalItems,
            icon: Package,
            color: "bg-orange-50 text-orange-700",
        },
        {
            title: "Active Reports",
            value: stats?.activeItems,
            icon: Search,
            color: "bg-green-50 text-green-700",
        },
        {
            title: "Recovered Items",
            value: stats?.recoveredItems,
            icon: CheckCircle2,
            color: "bg-purple-50 text-purple-700",
        },
        {
            title: "Total Claims",
            value: stats?.totalClaims,
            icon: ClipboardList,
            color: "bg-amber-50 text-amber-700",
        },
        {
            title: "Pending Claims",
            value: stats?.pendingClaims,
            icon: Clock,
            color: "bg-red-50 text-red-700",
        },
    ];

    if (loading && !dashboard) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F7F3EB]">
                <div className="text-center">
                    <Loader2 className="w-9 h-9 animate-spin text-[#D97757] mx-auto mb-3" />
                    <p className="text-gray-600">Loading admin dashboard...</p>
                </div>
            </div>
        );
    }

    if (!authorized) return null;

    return (
        <div className="min-h-screen bg-[#F7F3EB]">
            {/* Header
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-5 py-5 flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="text-[#D97757]" size={25} />
                            <h1 className="text-2xl font-bold text-gray-900">
                                FoundIt Admin
                            </h1>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                            Manage users, reports and claims
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={loadDashboard}
                            disabled={loading}
                            className="inline-flex items-center gap-2 border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-2 bg-[#D97757] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#c56849]"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </div>
            </header> */}

            <main className="max-w-7xl mx-auto px-5 py-8">
                {/* Welcome */}
                <div className="mb-8">
                    <p className="text-sm font-semibold text-[#D97757] uppercase tracking-wider">
                        Administration
                    </p>
                    <h2 className="text-3xl font-bold text-gray-900 mt-2">
                        Dashboard Overview
                    </h2>
                    <p className="text-gray-500 mt-2">
                        Monitor activity across your FoundIt platform.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        <AlertCircle size={20} />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {dashboard && (
                    <>
                        {/* Statistics */}
                        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {statCards.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.title}
                                        className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-500 font-medium">
                                                    {stat.title}
                                                </p>
                                                <h3 className="text-3xl font-bold text-gray-900 mt-3">
                                                    {stat.value ?? 0}
                                                </h3>
                                            </div>

                                            <div className={`p-4 rounded-xl ${stat.color}`}>
                                                <Icon size={25} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </section>

                        {/* Lost and Found Summary */}
                        <section className="mt-8 bg-white border border-gray-200 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-5">
                                Lost and Found Overview
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                <Summary
                                    label="Lost Reports"
                                    value={stats?.totalLostItems}
                                    color="text-red-600"
                                />
                                <Summary
                                    label="Found Reports"
                                    value={stats?.totalFoundItems}
                                    color="text-green-600"
                                />
                                <Summary
                                    label="Approved Claims"
                                    value={stats?.approvedClaims}
                                    color="text-blue-600"
                                />
                                <Summary
                                    label="Rejected Claims"
                                    value={stats?.rejectedClaims}
                                    color="text-gray-600"
                                />
                            </div>
                        </section>

                        {/* Recent Activity */}
                        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                            {/* Recent Reports */}
                            <div className="bg-white border border-gray-200 rounded-2xl p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="text-lg font-bold text-gray-900">
                                        Recent Reports
                                    </h3>
                                    <Package className="text-[#D97757]" />
                                </div>

                                {dashboard.recentItems?.length > 0 ? (
                                    <div className="space-y-4">
                                        {dashboard.recentItems.map((item) => (
                                            <div
                                                key={item._id}
                                                className="border-b border-gray-100 pb-4 last:border-0"
                                            >
                                                <div className="flex justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-gray-900 truncate">
                                                            {item.title}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Reported by{" "}
                                                            {item.reportedBy?.name || "Unknown"}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            {formatDate(item.createdAt)}
                                                        </p>
                                                    </div>

                                                    <div className="text-right shrink-0">
                                                        <span
                                                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${item.type === "LOST"
                                                                ? "bg-red-100 text-red-700"
                                                                : "bg-green-100 text-green-700"
                                                                }`}
                                                        >
                                                            {item.type}
                                                        </span>
                                                        <p className="text-xs text-gray-500 mt-2">
                                                            {item.status}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <Empty message="No reports available yet." />
                                )}
                            </div>

                            {/* Recent Claims */}
                            <div className="bg-white border border-gray-200 rounded-2xl p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="text-lg font-bold text-gray-900">
                                        Recent Claims
                                    </h3>
                                    <ClipboardList className="text-[#D97757]" />
                                </div>

                                {dashboard.recentClaims?.length > 0 ? (
                                    <div className="space-y-4">
                                        {dashboard.recentClaims.map((claim) => (
                                            <div
                                                key={claim._id}
                                                className="border-b border-gray-100 pb-4 last:border-0"
                                            >
                                                <div className="flex justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-gray-900 truncate">
                                                            {claim.item?.title || "Unknown item"}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Claimed by{" "}
                                                            {claim.claimant?.name || "Unknown"}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            {formatDate(claim.createdAt)}
                                                        </p>
                                                    </div>

                                                    <span
                                                        className={`h-fit text-xs font-semibold px-2.5 py-1 rounded-full ${claim.status === "APPROVED"
                                                            ? "bg-green-100 text-green-700"
                                                            : claim.status === "REJECTED"
                                                                ? "bg-red-100 text-red-700"
                                                                : "bg-amber-100 text-amber-700"
                                                            }`}
                                                    >
                                                        {claim.status}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <Empty message="No claims available yet." />
                                )}
                            </div>
                        </section>

                        {/* Navigation */}
                        <section className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            <AdminLink
                                title="Manage Users"
                                description="View and manage registered accounts."
                                href="/pages/admin/users"
                                icon={<Users size={22} />}
                            />

                            <AdminLink
                                title="Manage Items"
                                description="Review all lost and found reports."
                                href="/pages/admin/items"
                                icon={<Package size={22} />}
                            />

                            <AdminLink
                                title="Manage Claims"
                                description="Monitor claims submitted by users."
                                href="/pages/admin/claims"
                                icon={<ClipboardList size={22} />}
                            />

                            <AdminLink
                                title="Activity Logs"
                                description="Track administrative actions."
                                href="/pages/admin/activity-logs"
                                icon={<Activity size={22} />}
                            />
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

function Summary({ label, value, color }: SummaryProps) {
    return (
        <div className="bg-gray-50 rounded-xl p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className={`text-2xl font-bold mt-2 ${color}`}>
                {value ?? 0}
            </p>
        </div>
    );
}

function Empty({ message }: EmptyProps) {
    return (
        <div className="text-center py-10 text-sm text-gray-500">
            {message}
        </div>
    );
}

function AdminLink({ title, description, href, icon }: AdminLinkProps) {
    return (
        <Link
            href={href}
            className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between gap-4 hover:border-[#D97757] hover:shadow-sm transition"
        >
            <div className="flex items-center gap-4">
                <div className="bg-[#F7F3EB] text-[#D97757] p-3 rounded-xl">
                    {icon}
                </div>
                <div>
                    <h3 className="font-bold text-gray-900">{title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{description}</p>
                </div>
            </div>

            <ArrowUpRight className="text-gray-400 shrink-0" size={20} />
        </Link>
    );
}
