"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import Link from "next/link";
import {
    Search,
    Package,
    MapPin,
    CalendarDays,
    ArrowUpRight,
    Clock3,
    CheckCircle2,
    XCircle,
    Loader2,
    AlertCircle,
    RefreshCw,
    FileText,
} from "lucide-react";

import { Api } from "@/lib/api";
import { Auth } from "@/lib/auth";

type ClaimStatus = "PENDING" | "APPROVED" | "REJECTED";

interface ClaimedItem {
    _id?: string;
    title?: string;
    type?: string;
    imageUrl?: string;
    status?: string;
}

interface Claim {
    _id: string;
    status?: ClaimStatus | string;
    item?: ClaimedItem | null;
    description?: string;
    createdAt?: string;
}

interface ClaimsResponse {
    claims?: Claim[];
}

interface ClaimFilter {
    label: string;
    value: "ALL" | ClaimStatus;
}

interface ClaimStat {
    label: string;
    value: number;
    color: string;
    bg: string;
    icon: ReactNode;
}


export default function MyClaim() {
    const [claims, setClaims] = useState<Claim[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [search, setSearch] = useState<string>("");
    const [activeFilter, setActiveFilter] = useState<"ALL" | ClaimStatus>("ALL");
    const [authRequired, setAuthRequired] = useState<boolean>(false);

    const loadClaims = async () => {
        try {
            setLoading(true);
            setError("");

            const token = Auth.getToken();

            if (!token) {
                setAuthRequired(true);
                setClaims([]);
                return;
            }

            setAuthRequired(false);

            const response = (await Api.getMyClaims()) as ClaimsResponse;
            setClaims(response.claims || []);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load your claims");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadClaims();
    }, []);

    const pendingCount = claims.filter(
        (claim) => claim.status === "PENDING"
    ).length;

    const approvedCount = claims.filter(
        (claim) => claim.status === "APPROVED"
    ).length;

    const rejectedCount = claims.filter(
        (claim) => claim.status === "REJECTED"
    ).length;

    const filteredClaims = useMemo(() => {
        return claims.filter((claim) => {
            const matchesStatus =
                activeFilter === "ALL" || claim.status === activeFilter;

            const searchText = search.toLowerCase().trim();
            const item = claim.item || {};

            const matchesSearch =
                !searchText ||
                item.title?.toLowerCase().includes(searchText) ||
                item.type?.toLowerCase().includes(searchText) ||
                claim.description?.toLowerCase().includes(searchText);

            return matchesStatus && matchesSearch;
        });
    }, [claims, activeFilter, search]);

    const formatDate = (date: string | undefined) => {
        if (!date) return "Date not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const statusStyles: Record<ClaimStatus, string> = {
        PENDING: "bg-amber-100 text-amber-700",
        APPROVED: "bg-green-100 text-green-700",
        REJECTED: "bg-red-100 text-red-700",
    };

    const statusIcons: Record<ClaimStatus, ReactNode> = {
        PENDING: <Clock3 size={15} />,
        APPROVED: <CheckCircle2 size={15} />,
        REJECTED: <XCircle size={15} />,
    };

    const filters: ClaimFilter[] = [
        { label: "All Claims", value: "ALL" },
        { label: "Pending", value: "PENDING" },
        { label: "Approved", value: "APPROVED" },
        { label: "Rejected", value: "REJECTED" },
    ];

    if (authRequired && !loading) {
        return (
            <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center px-4">
                <div className="max-w-md w-full rounded-2xl border border-[#E8E0D4] bg-white p-8 text-center shadow-sm">
                    <FileText className="mx-auto mb-4 text-[#B78636]" size={48} />

                    <h1 className="font-fraunces text-3xl font-semibold">
                        Login Required
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-[#73766F]">
                        Please log in to view the claims you have submitted.
                    </p>

                    <Link
                        href="/pages/loginpage?redirect=/pages/my-claims"
                        className="mt-6 inline-flex rounded-full bg-[#D97757] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#B95E41]"
                    >
                        Login to Continue
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F7F3EB] px-4 py-8 text-[#263238] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">
                {/* Page Heading */}
                <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 font-space-mono text-xs uppercase tracking-[0.2em] text-[#B78636]">
                            Your activity
                        </p>

                        <h1 className="font-fraunces text-4xl font-semibold sm:text-5xl">
                            My Claims<span className="text-[#D97757]">.</span>
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-[#73766F]">
                            Track the claims you have submitted for found items.
                        </p>
                    </div>

                    <Link
                        href="/pages/browse"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D97757] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#B95E41]"
                    >
                        Browse Items
                        <ArrowUpRight size={15} />
                    </Link>
                </div>

                {/* Error Message */}
                {error && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <AlertCircle size={19} className="mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Statistics */}
                <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {([
                        {
                            label: "Total Claims",
                            value: claims.length,
                            color: "#B78636",
                            bg: "#F8F0DD",
                            icon: <FileText size={20} />,
                        },
                        {
                            label: "Pending",
                            value: pendingCount,
                            color: "#B78636",
                            bg: "#F8F0DD",
                            icon: <Clock3 size={20} />,
                        },
                        {
                            label: "Approved",
                            value: approvedCount,
                            color: "#71866A",
                            bg: "#EDF3E9",
                            icon: <CheckCircle2 size={20} />,
                        },
                        {
                            label: "Rejected",
                            value: rejectedCount,
                            color: "#D97757",
                            bg: "#FFF0E9",
                            icon: <XCircle size={20} />,
                        },
                    ] satisfies ClaimStat[]).map((stat: ClaimStat) => (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-[#E8E0D4] bg-white/80 p-5 transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div className="mb-5 flex items-center justify-between">
                                <span className="text-xs font-medium text-[#73766F]">
                                    {stat.label}
                                </span>

                                <span
                                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                                    style={{
                                        color: stat.color,
                                        backgroundColor: stat.bg,
                                    }}
                                >
                                    {stat.icon}
                                </span>
                            </div>

                            <p
                                className="font-fraunces text-4xl font-semibold"
                                style={{ color: stat.color }}
                            >
                                {loading ? "..." : String(stat.value).padStart(2, "0")}
                            </p>
                        </div>
                    ))}
                </section>

                {/* Search and Filters */}
                <section className="mb-7 rounded-2xl border border-[#E8E0D4] bg-white/80 p-5 sm:p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative w-full lg:max-w-md">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99958B]"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                                placeholder="Search by item name or claim description..."
                                className="w-full rounded-full border border-[#E8E0D4] bg-[#FAF8F3] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#B78636] focus:ring-2 focus:ring-[#B78636]/10"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {filters.map((filter) => (
                                <button
                                    key={filter.value}
                                    onClick={() => setActiveFilter(filter.value)}
                                    className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                                        activeFilter === filter.value
                                            ? "bg-[#263238] text-white"
                                            : "border border-[#E8E0D4] text-[#73766F] hover:bg-[#F7F3EB]"
                                    }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Claims Heading */}
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="font-fraunces text-2xl font-semibold">
                            Submitted Claims
                        </h2>

                        <p className="mt-1 text-xs text-[#85867E]">
                            {loading
                                ? "Loading your claims..."
                                : `${filteredClaims.length} claim(s) found`}
                        </p>
                    </div>

                    <button
                        onClick={loadClaims}
                        disabled={loading}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#B78636] transition hover:text-[#8D6525] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="rounded-2xl border border-[#E8E0D4] bg-white/80 p-14 text-center">
                        <Loader2
                            size={32}
                            className="mx-auto mb-4 animate-spin text-[#B78636]"
                        />
                        <p className="text-sm text-[#73766F]">
                            Loading your claims...
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && claims.length === 0 && !error && (
                    <div className="rounded-2xl border border-dashed border-[#DDD5C8] bg-white/60 px-6 py-16 text-center">
                        <Package
                            size={52}
                            className="mx-auto mb-5 text-[#B78636]"
                        />

                        <h3 className="font-fraunces text-2xl font-semibold">
                            No claims yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#85867E]">
                            You haven't submitted any claims. Browse found items
                            and submit a claim if you recognize something.
                        </p>

                        <Link
                            href="/pages/browse"
                            className="mt-6 inline-flex rounded-full bg-[#D97757] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#B95E41]"
                        >
                            Browse Found Items
                        </Link>
                    </div>
                )}

                {/* No Filter Results */}
                {!loading && claims.length > 0 && filteredClaims.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#DDD5C8] bg-white/60 px-6 py-14 text-center">
                        <Search
                            size={40}
                            className="mx-auto mb-4 text-[#B78636]"
                        />

                        <h3 className="font-fraunces text-xl font-semibold">
                            No matching claims
                        </h3>

                        <p className="mt-2 text-sm text-[#85867E]">
                            Try changing your search or status filter.
                        </p>

                        <button
                            onClick={() => {
                                setSearch("");
                                setActiveFilter("ALL");
                            }}
                            className="mt-5 text-xs font-semibold text-[#B78636] hover:underline"
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Claims Grid */}
                {!loading && filteredClaims.length > 0 && (
                    <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {filteredClaims.map((claim) => {
                            const item = claim.item || {};
                            const status: ClaimStatus = claim.status === "APPROVED" || claim.status === "REJECTED" ? claim.status : "PENDING";

                            return (
                                <article
                                    key={claim._id}
                                    className="overflow-hidden rounded-2xl border border-[#E8E0D4] bg-white/90 transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className="flex flex-col sm:flex-row">
                                        {/* Item Image */}
                                        <div className="h-48 shrink-0 bg-[#F0EDE6] sm:h-auto sm:w-44">
                                            {item.imageUrl ? (
                                                <img
                                                    src={item.imageUrl}
                                                    alt={item.title || "Claimed item"}
                                                    className="h-full min-h-48 w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full min-h-48 items-center justify-center text-[#B8B3A7]">
                                                    <Package size={52} />
                                                </div>
                                            )}
                                        </div>

                                        {/* Claim Details */}
                                        <div className="min-w-0 flex-1 p-5">
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <span className="rounded-full bg-[#F8F0DD] px-3 py-1.5 font-space-mono text-[10px] font-semibold tracking-wider text-[#8D6525]">
                                                    {item.type || "ITEM"}
                                                </span>

                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                                                        statusStyles[status] ||
                                                        "bg-gray-100 text-gray-600"
                                                    }`}
                                                >
                                                    {statusIcons[status]}
                                                    {status}
                                                </span>
                                            </div>

                                            <h3 className="font-fraunces text-xl font-semibold text-[#263238]">
                                                {item.title || "Item details unavailable"}
                                            </h3>

                                            <p className="mt-3 text-xs leading-6 text-[#73766F]">
                                                {claim.description || "No claim description provided."}
                                            </p>

                                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#EEE9E0] pt-4 text-[11px] text-[#85867E]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarDays size={13} className="text-[#B78636]" />
                                                    Submitted {formatDate(claim.createdAt)}
                                                </span>

                                                {item.status && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <MapPin size={13} className="text-[#B78636]" />
                                                        Item: {item.status}
                                                    </span>
                                                )}
                                            </div>

                                            {item._id ? (
                                                <Link
                                                    href={`/pages/item/${item._id}`}
                                                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#B78636] transition hover:text-[#8D6525]"
                                                >
                                                    View Item Details
                                                    <ArrowUpRight size={15} />
                                                </Link>
                                            ) : (
                                                <p className="mt-4 text-[11px] text-[#A3A196]">
                                                    The original item is no longer available.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}

                <p className="mt-10 text-center font-space-mono text-[10px] uppercase tracking-widest text-[#A3A196]">
                    FoundIt Campus Registry · My Claims
                </p>
            </div>
        </main>
    );
}
