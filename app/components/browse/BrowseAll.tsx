
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Search,
    Package,
    MapPin,
    CalendarDays,
    ArrowUpRight,
    Loader2,
    AlertCircle,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    SlidersHorizontal,
} from "lucide-react";

import { Api } from "@/lib/api";

// ================= TYPES =================

interface Item {
    _id: string;
    title: string;
    type: "LOST" | "FOUND";
    status?: "ACTIVE" | "CLAIMED" | "RECOVERED";
    imageUrl?: string;
    category?: string;
    brand?: string;
    description?: string;
    location?: string;
    date?: string;
    createdAt?: string;
}

interface Pagination {
    totalItems: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
    hasMore: boolean;
}

type ItemStatus = "ACTIVE" | "CLAIMED" | "RECOVERED";

interface TypeFilter {
    label: string;
    value: string;
}

// ================= COMPONENT =================

export default function BrowseAll() {
    const [items, setItems] = useState<Item[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    const [searchInput, setSearchInput] = useState<string>("");
    const [search, setSearch] = useState<string>("");
    const [activeType, setActiveType] = useState<string>("ALL");
    const [activeStatus, setActiveStatus] = useState<string>("ACTIVE");
    const [category, setCategory] = useState<string>("ALL");

    const [page, setPage] = useState<number>(1);

    const [pagination, setPagination] = useState<Pagination>({
        totalItems: 0,
        currentPage: 1,
        totalPages: 0,
        pageSize: 12,
        hasMore: false,
    });

    // Debounce search input so the API is not called on every keystroke
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 350);

        return () => clearTimeout(timer);
    }, [searchInput]);

    // ================= LOAD ITEMS =================

    const loadItems = async (): Promise<void> => {
        try {
            setLoading(true);
            setError("");

            const response = await Api.getBrowseItems({
                search,
                type: activeType,
                status: activeStatus,
                category,
                page,
                limit: 12,
            });

            setItems(response.items || []);

            setPagination(
                response.pagination || {
                    totalItems: 0,
                    currentPage: 1,
                    totalPages: 0,
                    pageSize: 12,
                    hasMore: false,
                }
            );

            setCategories(response.categories || []);
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Failed to load items";

            setError(message);
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadItems();
    }, [search, activeType, activeStatus, category, page]);

    // ================= DATE FORMAT =================

    const formatDate = (
        date: string | null | undefined
    ): string => {
        if (!date) return "Date not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // ================= RESET FILTERS =================

    const resetFilters = () => {
        setSearchInput("");
        setSearch("");
        setActiveType("ALL");
        setActiveStatus("ACTIVE");
        setCategory("ALL");
        setPage(1);
    };

    // ================= FILTER OPTIONS =================

    const typeFilters: TypeFilter[] = [
        { label: "All Items", value: "ALL" },
        { label: "Lost Items", value: "LOST" },
        { label: "Found Items", value: "FOUND" },
    ];

    // ================= STATUS STYLES =================

    const statusStyles: Record<ItemStatus, string> = {
        ACTIVE: "bg-green-100 text-green-700",
        CLAIMED: "bg-amber-100 text-amber-700",
        RECOVERED: "bg-blue-100 text-blue-700",
    };

    // ================= UI =================

    return (
        <main className="min-h-screen bg-[#F7F3EB] px-4 py-8 text-[#263238] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">

                {/* Page Heading */}
                <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 font-space-mono text-xs uppercase tracking-[0.2em] text-[#B78636]">
                            Campus registry
                        </p>

                        <h1 className="font-fraunces text-4xl font-semibold sm:text-5xl">
                            Browse Items<span className="text-[#D97757]">.</span>
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-[#73766F]">
                            Explore lost and found reports from your campus.
                            Search for an item or narrow the results using filters.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/pages/lostpage"
                            className="inline-flex items-center justify-center rounded-full bg-[#D97757] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#B95E41]"
                        >
                            Report Lost
                        </Link>

                        <Link
                            href="/pages/foundpage"
                            className="inline-flex items-center justify-center rounded-full border border-[#71866A] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#4D6447] transition hover:bg-[#EDF3E9]"
                        >
                            Report Found
                        </Link>
                    </div>
                </div>

                {/* Search and Filters */}
                <section className="mb-7 rounded-2xl border border-[#E8E0D4] bg-white/80 p-5 sm:p-6">

                    <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center">
                        <div className="relative w-full flex-1">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99958B]"
                            />

                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search title, category, brand, color or location..."
                                className="w-full rounded-full border border-[#E8E0D4] bg-[#FAF8F3] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#B78636] focus:ring-2 focus:ring-[#B78636]/10"
                            />
                        </div>

                        <div className="flex items-center gap-2 text-xs text-[#85867E]">
                            <SlidersHorizontal size={16} />
                            <span>Filter reports</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-5 border-t border-[#EEE9E0] pt-5 lg:flex-row lg:items-end lg:justify-between">

                        <div>
                            <p className="mb-3 text-xs font-semibold text-[#73766F]">
                                Item type
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {typeFilters.map((filter) => (
                                    <button
                                        key={filter.value}
                                        onClick={() => {
                                            setActiveType(filter.value);
                                            setPage(1);
                                        }}
                                        className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                                            activeType === filter.value
                                                ? "bg-[#263238] text-white"
                                                : "border border-[#E8E0D4] text-[#73766F] hover:bg-[#F7F3EB]"
                                        }`}
                                    >
                                        {filter.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                            <label className="text-xs font-semibold text-[#73766F]">
                                Status

                                <select
                                    value={activeStatus}
                                    onChange={(e) => {
                                        setActiveStatus(e.target.value);
                                        setPage(1);
                                    }}
                                    className="mt-2 block w-full min-w-40 rounded-full border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-2.5 text-xs font-medium text-[#263238] outline-none focus:border-[#B78636]"
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="ALL">All statuses</option>
                                    <option value="CLAIMED">Claimed</option>
                                    <option value="RECOVERED">Recovered</option>
                                </select>
                            </label>

                            <label className="text-xs font-semibold text-[#73766F]">
                                Category

                                <select
                                    value={category}
                                    onChange={(e) => {
                                        setCategory(e.target.value);
                                        setPage(1);
                                    }}
                                    className="mt-2 block w-full min-w-40 rounded-full border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-2.5 text-xs font-medium text-[#263238] outline-none focus:border-[#B78636]"
                                >
                                    <option value="ALL">All categories</option>

                                    {categories.map((itemCategory) => (
                                        <option
                                            key={itemCategory}
                                            value={itemCategory}
                                        >
                                            {itemCategory}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>
                </section>

                {/* Results Heading */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-fraunces text-2xl font-semibold">
                            Recently Reported
                        </h2>

                        <p className="mt-1 text-xs text-[#85867E]">
                            {loading
                                ? "Finding items..."
                                : `${pagination.totalItems} item(s) found`}
                        </p>
                    </div>

                    <button
                        onClick={resetFilters}
                        className="text-xs font-semibold text-[#B78636] transition hover:text-[#8D6525] hover:underline"
                    >
                        Reset filters
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <AlertCircle size={19} className="mt-0.5 shrink-0" />

                        <span>{error}</span>

                        <button
                            onClick={loadItems}
                            className="ml-auto shrink-0 font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="rounded-2xl border border-[#E8E0D4] bg-white/80 p-14 text-center">
                        <Loader2
                            size={32}
                            className="mx-auto mb-4 animate-spin text-[#B78636]"
                        />

                        <p className="text-sm text-[#73766F]">
                            Loading campus reports...
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && items.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#DDD5C8] bg-white/60 px-6 py-16 text-center">
                        <Package
                            size={52}
                            className="mx-auto mb-5 text-[#B78636]"
                        />

                        <h3 className="font-fraunces text-2xl font-semibold">
                            No items found
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#85867E]">
                            No reports match your current search and filters.
                            Try adjusting them or check back later.
                        </p>

                        <button
                            onClick={resetFilters}
                            className="mt-6 rounded-full bg-[#263238] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#3B4A50]"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}

                {/* Items Grid */}
                {!loading && items.length > 0 && (
                    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                        {items.map((item) => {
                            const isLost = item.type === "LOST";

                            return (
                                <article
                                    key={item._id}
                                    className="overflow-hidden rounded-2xl border border-[#E8E0D4] bg-white/90 transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <Link
                                        href={`/pages/item/${item._id}`}
                                        className="group relative block h-52 overflow-hidden bg-[#F0EDE6]"
                                    >
                                        {item.imageUrl ? (
                                            <img
                                                src={item.imageUrl}
                                                alt={item.title}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-[#B8B3A7]">
                                                <Package size={58} />
                                            </div>
                                        )}

                                        <span
                                            className={`absolute left-4 top-4 rounded-full px-3 py-1.5 font-space-mono text-[10px] font-semibold tracking-wider ${
                                                isLost
                                                    ? "bg-[#FFF0E9] text-[#A94E32]"
                                                    : "bg-[#EDF3E9] text-[#4D6447]"
                                            }`}
                                        >
                                            {item.type}
                                        </span>

                                        <span
                                            className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                                                statusStyles[item.status || "ACTIVE"] ||
                                                "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                            {item.status || "ACTIVE"}
                                        </span>
                                    </Link>

                                    <div className="p-5">
                                        <div className="mb-3">
                                            <h3 className="truncate font-fraunces text-xl font-semibold text-[#263238]">
                                                {item.title}
                                            </h3>

                                            <p className="mt-1 text-xs text-[#85867E]">
                                                {item.category || "Uncategorized"}
                                                {item.brand ? ` · ${item.brand}` : ""}
                                            </p>
                                        </div>

                                        {item.description && (
                                            <p className="mb-4 line-clamp-2 text-xs leading-5 text-[#73766F]">
                                                {item.description}
                                            </p>
                                        )}

                                        <div className="space-y-2 border-t border-[#EEE9E0] pt-4">

                                            <p className="flex items-center gap-2 text-xs text-[#73766F]">
                                                <MapPin
                                                    size={15}
                                                    className="shrink-0 text-[#B78636]"
                                                />

                                                <span className="truncate">
                                                    {item.location || "Location not specified"}
                                                </span>
                                            </p>

                                            <p className="flex items-center gap-2 text-xs text-[#73766F]">
                                                <CalendarDays
                                                    size={15}
                                                    className="shrink-0 text-[#B78636]"
                                                />

                                                {formatDate(item.date || item.createdAt)}
                                            </p>
                                        </div>

                                        <div className="mt-5 border-t border-[#EEE9E0] pt-4">
                                            <Link
                                                href={`/pages/item/${item._id}`}
                                                className="inline-flex items-center gap-2 text-xs font-semibold text-[#B78636] transition hover:text-[#8D6525]"
                                            >
                                                View Details
                                                <ArrowUpRight size={15} />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}

                {/* Pagination */}
                {!loading && pagination.totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-4">

                        <button
                            onClick={() =>
                                setPage((current) => Math.max(1, current - 1))
                            }
                            disabled={page <= 1}
                            className="inline-flex items-center gap-2 rounded-full border border-[#E8E0D4] bg-white px-5 py-2.5 text-xs font-semibold text-[#59636A] transition hover:bg-[#F7F3EB] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={15} />
                            Previous
                        </button>

                        <span className="font-space-mono text-xs text-[#73766F]">
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </span>

                        <button
                            onClick={() =>
                                setPage((current) => current + 1)
                            }
                            disabled={!pagination.hasMore}
                            className="inline-flex items-center gap-2 rounded-full border border-[#E8E0D4] bg-white px-5 py-2.5 text-xs font-semibold text-[#59636A] transition hover:bg-[#F7F3EB] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={15} />
                        </button>
                    </div>
                )}

                <p className="mt-10 text-center font-space-mono text-[10px] uppercase tracking-widest text-[#A3A196]">
                    FoundIt Campus Registry · Browse Items
                </p>

            </div>
        </main>
    );
}
