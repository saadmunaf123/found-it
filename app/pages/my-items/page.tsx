
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Search,
    Plus,
    Package,
    MapPin,
    CalendarDays,
    ArrowUpRight,
    CheckCircle2,
    Loader2,
    AlertCircle,
    RefreshCw,
    LayoutGrid,
    Pencil,
    Trash2,
    X,
    Save,
} from "lucide-react";

import { Api } from "@/lib/api";
import { Auth } from "@/lib/auth";


type ItemType = "LOST" | "FOUND";
type ItemStatus = "ACTIVE" | "CLAIMED" | "RECOVERED";
type TypeFilter = "ALL" | ItemType;
type StatusFilter = "ALL" | ItemStatus;

interface Item {
    _id: string;
    title: string;
    type: ItemType;
    status?: ItemStatus;
    category?: string;
    brand?: string;
    color?: string;
    location?: string;
    date?: string;
    createdAt?: string;
    description?: string;
    imageUrl?: string;
}

interface ItemsResponse {
    items?: Item[];
}

interface EditForm {
    title: string;
    category: string;
    brand: string;
    color: string;
    location: string;
    date: string;
    description: string;
    image: File | null;
}

interface ItemFilter {
    label: string;
    value: TypeFilter;
}

interface ItemStat {
    label: string;
    value: number;
    color: string;
    bg: string;
    icon: ReactNode;
}


export default function MyItemsPage() {
    const router = useRouter();

    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [search, setSearch] = useState<string>("");
    const [activeFilter, setActiveFilter] = useState<TypeFilter>("ALL");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [recoveringId, setRecoveringId] = useState<string | null>(null);
    const [authRequired, setAuthRequired] = useState<boolean>(false);

    // Edit and delete state
    const [editingItem, setEditingItem] = useState<Item | null>(null);
    const [editForm, setEditForm] = useState<EditForm>({
        title: "",
        category: "",
        brand: "",
        color: "",
        location: "",
        date: "",
        description: "",
        image: null,
    });
    const [savingEdit, setSavingEdit] = useState<boolean>(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const loadItems = async () => {
        try {
            setLoading(true);
            setError("");

            const token = Auth.getToken();

            if (!token) {
                setAuthRequired(true);
                setItems([]);
                return;
            }

            setAuthRequired(false);

            const response = (await Api.getMyItems()) as ItemsResponse;

            setItems(response.items || []);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load your items");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadItems();
    }, []);

    // Item statistics
    const totalItems = items.length;

    const lostCount = items.filter(
        (item) => item.type === "LOST"
    ).length;

    const foundCount = items.filter(
        (item) => item.type === "FOUND"
    ).length;

    const recoveredCount = items.filter(
        (item) => item.status === "RECOVERED"
    ).length;

    // Search and filter items
    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const matchesType =
                activeFilter === "ALL" ||
                item.type === activeFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                item.status === statusFilter;

            const searchText = search.toLowerCase().trim();

            const matchesSearch =
                !searchText ||
                item.title?.toLowerCase().includes(searchText) ||
                item.category?.toLowerCase().includes(searchText) ||
                item.brand?.toLowerCase().includes(searchText) ||
                item.location?.toLowerCase().includes(searchText);

            return (
                matchesType &&
                matchesStatus &&
                matchesSearch
            );
        });
    }, [items, activeFilter, statusFilter, search]);

    const formatDate = (date: string | undefined) => {
        if (!date) return "Date not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const handleRecovered = async (itemId: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this item as recovered?"
        );

        if (!confirmed) return;

        try {
            setRecoveringId(itemId);
            setError("");

            await Api.markItemRecovered(itemId);

            setItems((previousItems) =>
                previousItems.map((item) =>
                    item._id === itemId
                        ? { ...item, status: "RECOVERED" }
                        : item
                )
            );
        } catch (err: unknown) {
            setError(
                err instanceof Error ? err.message : "Unable to update item status"
            );
        } finally {
            setRecoveringId(null);
        }
    };

    // Open the edit form with the selected item's existing details
    const handleEditClick = (item: Item) => {
        setError("");
        setEditingItem(item);
        setEditForm({
            title: item.title || "",
            category: item.category || "",
            brand: item.brand || "",
            color: item.color || "",
            location: item.location || "",
            date: item.date ? new Date(item.date).toISOString().slice(0, 10) : "",
            description: item.description || "",
            image: null,
        });
    };

    const handleEditChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const files = e.target instanceof HTMLInputElement ? e.target.files : null;
        setEditForm((previous) => ({
            ...previous,
            [name]: name === "image" ? (files?.[0] || null) : value,
        }));
    };

    const handleUpdateItem = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!editingItem) return;

        try {
            setSavingEdit(true);
            setError("");

            const formData = new FormData();
            formData.append("title", editForm.title.trim());
            formData.append("category", editForm.category);
            formData.append("brand", editForm.brand);
            formData.append("color", editForm.color);
            formData.append("location", editForm.location);
            formData.append("date", editForm.date);
            formData.append("description", editForm.description);

            if (editForm.image) {
                formData.append("image", editForm.image);
            }

            const response = await Api.updateItem(editingItem._id, formData);

            setItems((previousItems) =>
                previousItems.map((item) =>
                    item._id === editingItem._id
                        ? { ...item, ...response.item }
                        : item
                )
            );

            setEditingItem(null);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to update item");
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteItem = async (item: Item) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${item.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingId(item._id);
            setError("");

            await Api.deleteItem(item._id);

            setItems((previousItems) =>
                previousItems.filter((currentItem) => currentItem._id !== item._id)
            );
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to delete item");
        } finally {
            setDeletingId(null);
        }
    };

    const filters: ItemFilter[] = [
        { label: "All Items", value: "ALL" },
        { label: "Lost Items", value: "LOST" },
        { label: "Found Items", value: "FOUND" },
    ];

    const statusStyles: Record<ItemStatus, string> = {
        ACTIVE: "bg-green-100 text-green-700",
        CLAIMED: "bg-amber-100 text-amber-700",
        RECOVERED: "bg-blue-100 text-blue-700",
    };

    // Login required
    if (authRequired && !loading) {
        return (
            <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center px-4">
                <div className="max-w-md w-full rounded-2xl border border-[#E8E0D4] bg-white p-8 text-center shadow-sm">
                    <Package className="mx-auto mb-4 text-[#B78636]" size={48} />

                    <h1 className="font-fraunces text-3xl font-semibold">
                        Login Required
                    </h1>

                    <p className="mt-3 text-sm text-[#73766F] leading-6">
                        Please log in to view the items you have reported.
                    </p>

                    <Link
                        href="/pages/loginpage?redirect=/pages/my-items"
                        className="mt-6 inline-flex rounded-full bg-[#D97757] px-7 py-3 text-sm font-semibold text-white hover:bg-[#B95E41] transition"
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
                            Your registry
                        </p>

                        <h1 className="font-fraunces text-4xl font-semibold sm:text-5xl">
                            My Items<span className="text-[#D97757]">.</span>
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-[#73766F]">
                            Manage all the lost and found items you have reported.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/pages/report/lost"
                            className="inline-flex items-center gap-2 rounded-full bg-[#D97757] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#B95E41]"
                        >
                            <Plus size={16} />
                            Report Lost
                        </Link>

                        <Link
                            href="/pages/report/found"
                            className="inline-flex items-center gap-2 rounded-full border border-[#71866A] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#4D6447] transition hover:bg-[#EDF3E9]"
                        >
                            <Plus size={16} />
                            Report Found
                        </Link>
                    </div>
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
                            label: "Total Reports",
                            value: totalItems,
                            color: "#B78636",
                            bg: "#F8F0DD",
                            icon: <LayoutGrid size={20} />,
                        },
                        {
                            label: "Lost Items",
                            value: lostCount,
                            color: "#D97757",
                            bg: "#FFF0E9",
                            icon: <Package size={20} />,
                        },
                        {
                            label: "Found Items",
                            value: foundCount,
                            color: "#71866A",
                            bg: "#EDF3E9",
                            icon: <CheckCircle2 size={20} />,
                        },
                        {
                            label: "Recovered",
                            value: recoveredCount,
                            color: "#64748B",
                            bg: "#EEF1F5",
                            icon: <CheckCircle2 size={20} />,
                        },
                    ] satisfies ItemStat[]).map((stat: ItemStat) => (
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

                        {/* Search */}
                        <div className="relative w-full lg:max-w-md">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99958B]"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                                placeholder="Search by title, category, brand or location..."
                                className="w-full rounded-full border border-[#E8E0D4] bg-[#FAF8F3] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#B78636] focus:ring-2 focus:ring-[#B78636]/10"
                            />
                        </div>

                        {/* Type Filters */}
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

                    {/* Status Filter */}
                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#EEE9E0] pt-5">
                        <span className="text-xs font-semibold text-[#73766F]">
                            Status:
                        </span>

                        {(["ALL", "ACTIVE", "CLAIMED", "RECOVERED"] as StatusFilter[]).map(
                            (status: StatusFilter) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-wide transition ${
                                        statusFilter === status
                                            ? "bg-[#F8F0DD] text-[#8D6525]"
                                            : "text-[#85867E] hover:bg-[#F7F3EB]"
                                    }`}
                                >
                                    {status === "ALL" ? "All Statuses" : status}
                                </button>
                            )
                        )}
                    </div>
                </section>

                {/* Items Heading */}
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="font-fraunces text-2xl font-semibold">
                            Your Reports
                        </h2>

                        <p className="mt-1 text-xs text-[#85867E]">
                            {loading
                                ? "Loading your reports..."
                                : `${filteredItems.length} item(s) found`}
                        </p>
                    </div>

                    <button
                        onClick={loadItems}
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
                            Loading your items...
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && items.length === 0 && !error && (
                    <div className="rounded-2xl border border-dashed border-[#DDD5C8] bg-white/60 px-6 py-16 text-center">
                        <Package
                            size={52}
                            className="mx-auto mb-5 text-[#B78636]"
                        />

                        <h3 className="font-fraunces text-2xl font-semibold">
                            No reports yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#85867E]">
                            You haven't reported any lost or found items yet. Start by submitting your first report.
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Link
                                href="/pages/report/lost"
                                className="rounded-full bg-[#D97757] px-6 py-3 text-xs font-semibold text-white hover:bg-[#B95E41]"
                            >
                                Report Lost Item
                            </Link>

                            <Link
                                href="/pages/report/found"
                                className="rounded-full border border-[#71866A] px-6 py-3 text-xs font-semibold text-[#4D6447] hover:bg-[#EDF3E9]"
                            >
                                Report Found Item
                            </Link>
                        </div>
                    </div>
                )}

                {/* No Filter Results */}
                {!loading && items.length > 0 && filteredItems.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#DDD5C8] bg-white/60 px-6 py-14 text-center">
                        <Search
                            size={40}
                            className="mx-auto mb-4 text-[#B78636]"
                        />

                        <h3 className="font-fraunces text-xl font-semibold">
                            No matching items
                        </h3>

                        <p className="mt-2 text-sm text-[#85867E]">
                            Try changing your search or filters.
                        </p>

                        <button
                            onClick={() => {
                                setSearch("");
                                setActiveFilter("ALL");
                                setStatusFilter("ALL");
                            }}
                            className="mt-5 text-xs font-semibold text-[#B78636] hover:underline"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}

                {/* Items Grid */}
                {!loading && filteredItems.length > 0 && (
                    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredItems.map((item) => {
                            const isLost = item.type === "LOST";

                            return (
                                <article
                                    key={item._id}
                                    className="overflow-hidden rounded-2xl border border-[#E8E0D4] bg-white/90 transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    {/* Item Image */}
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

                                        <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-[#263238]">
                                            {item.status || "ACTIVE"}
                                        </span>
                                    </Link>

                                    {/* Item Content */}
                                    <div className="p-5">
                                        <div className="mb-3 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="truncate font-fraunces text-xl font-semibold text-[#263238]">
                                                    {item.title}
                                                </h3>

                                                <p className="mt-1 text-xs text-[#85867E]">
                                                    {item.category || "Uncategorized"}
                                                    {item.brand ? ` · ${item.brand}` : ""}
                                                </p>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                                                    statusStyles[item.status] ||
                                                    "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {item.status || "ACTIVE"}
                                            </span>
                                        </div>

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

                                        {/* Actions */}
                                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEE9E0] pt-4">
                                            <Link
                                                href={`/pages/item/${item._id}`}
                                                className="inline-flex items-center gap-2 text-xs font-semibold text-[#B78636] transition hover:text-[#8D6525]"
                                            >
                                                View Details
                                                <ArrowUpRight size={15} />
                                            </Link>

                                            <div className="flex flex-wrap items-center gap-2">
                                                {item.status === "ACTIVE" && (
                                                    <button
                                                        onClick={() => handleEditClick(item)}
                                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E0D4] px-3 py-2 text-[10px] font-semibold text-[#59636A] transition hover:bg-[#F7F3EB]"
                                                    >
                                                        <Pencil size={13} />
                                                        Edit
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleDeleteItem(item)}
                                                    disabled={deletingId === item._id}
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-2 text-[10px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    {deletingId === item._id ? (
                                                        <Loader2 size={13} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={13} />
                                                    )}
                                                    Delete
                                                </button>

                                                {item.status !== "RECOVERED" && (
                                                    <button
                                                        onClick={() => handleRecovered(item._id)}
                                                        disabled={recoveringId === item._id}
                                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF3E9] px-3 py-2 text-[10px] font-semibold text-[#4D6447] transition hover:bg-[#DDE9D7] disabled:opacity-50"
                                                    >
                                                        {recoveringId === item._id ? (
                                                            <Loader2 size={13} className="animate-spin" />
                                                        ) : (
                                                            <CheckCircle2 size={13} />
                                                        )}
                                                        Recovered
                                                    </button>
                                                )}

                                                {item.status === "RECOVERED" && (
                                                    <span className="text-[10px] font-semibold text-blue-600">
                                                        Successfully returned
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}

                {/* Edit Item Modal */}
                {editingItem && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172126]/60 p-4">
                        <div className="my-auto w-full max-w-2xl rounded-2xl border border-[#E8E0D4] bg-[#FFFEFC] p-6 shadow-2xl sm:p-8">
                            <div className="mb-6 flex items-start justify-between gap-4">
                                <div>
                                    <p className="mb-1 font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#B78636]">
                                        Manage report
                                    </p>
                                    <h2 className="font-fraunces text-2xl font-semibold text-[#263238]">
                                        Edit Item<span className="text-[#D97757]">.</span>
                                    </h2>
                                    <p className="mt-2 text-xs text-[#73766F]">
                                        Update the details of your {editingItem.type.toLowerCase()} report.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                    disabled={savingEdit}
                                    aria-label="Close edit form"
                                    className="rounded-full p-2 text-[#73766F] transition hover:bg-[#F7F3EB] disabled:opacity-50"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdateItem} className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <label className="text-xs font-semibold text-[#59636A]">
                                        Item title *
                                        <input
                                            name="title"
                                            value={editForm.title}
                                            onChange={handleEditChange}
                                            required
                                            maxLength={120}
                                            className="mt-2 w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                        />
                                    </label>

                                    <label className="text-xs font-semibold text-[#59636A]">
                                        Category
                                        <input
                                            name="category"
                                            value={editForm.category}
                                            onChange={handleEditChange}
                                            className="mt-2 w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                        />
                                    </label>

                                    <label className="text-xs font-semibold text-[#59636A]">
                                        Brand
                                        <input
                                            name="brand"
                                            value={editForm.brand}
                                            onChange={handleEditChange}
                                            className="mt-2 w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                        />
                                    </label>

                                    <label className="text-xs font-semibold text-[#59636A]">
                                        Color
                                        <input
                                            name="color"
                                            value={editForm.color}
                                            onChange={handleEditChange}
                                            className="mt-2 w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                        />
                                    </label>

                                    <label className="text-xs font-semibold text-[#59636A]">
                                        Location
                                        <input
                                            name="location"
                                            value={editForm.location}
                                            onChange={handleEditChange}
                                            className="mt-2 w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                        />
                                    </label>

                                    <label className="text-xs font-semibold text-[#59636A]">
                                        Date
                                        <input
                                            type="date"
                                            name="date"
                                            value={editForm.date}
                                            onChange={handleEditChange}
                                            className="mt-2 w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                        />
                                    </label>
                                </div>

                                <label className="block text-xs font-semibold text-[#59636A]">
                                    Description
                                    <textarea
                                        name="description"
                                        value={editForm.description}
                                        onChange={handleEditChange}
                                        rows={4}
                                        className="mt-2 w-full resize-y rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm font-normal outline-none focus:border-[#B78636]"
                                    />
                                </label>

                                <label className="block text-xs font-semibold text-[#59636A]">
                                    Replace image (optional)
                                    <input
                                        type="file"
                                        name="image"
                                        accept="image/*"
                                        onChange={handleEditChange}
                                        className="mt-2 block w-full rounded-xl border border-[#E8E0D4] bg-[#FAF8F3] px-3 py-2 text-xs font-normal file:mr-3 file:rounded-full file:border-0 file:bg-[#EDF3E9] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#4D6447]"
                                    />
                                    {editForm.image && (
                                        <span className="mt-2 block text-[11px] font-normal text-[#71866A]">
                                            Selected: {editForm.image.name}
                                        </span>
                                    )}
                                </label>

                                <div className="flex flex-wrap justify-end gap-3 border-t border-[#EEE9E0] pt-5">
                                    <button
                                        type="button"
                                        onClick={() => setEditingItem(null)}
                                        disabled={savingEdit}
                                        className="rounded-full border border-[#E8E0D4] px-5 py-3 text-xs font-semibold text-[#73766F] transition hover:bg-[#F7F3EB] disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={savingEdit}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#D97757] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#B95E41] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {savingEdit ? (
                                            <Loader2 size={15} className="animate-spin" />
                                        ) : (
                                            <Save size={15} />
                                        )}
                                        {savingEdit ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <p className="mt-10 text-center font-space-mono text-[10px] uppercase tracking-widest text-[#A3A196]">
                    FoundIt Campus Registry · My Items
                </p>
            </div>
        </main>
    );
}
