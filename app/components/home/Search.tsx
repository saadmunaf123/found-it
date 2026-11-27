
"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import Link from "next/link";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const Types = ["all", "lost", "found"];

const Categories = [
    "all",
    "Accessories",
    "Bags",
    "Books",
    "Clothing",
    "Documents",
    "Electronics",
    "Footwear",
    "Jewelry",
    "Keys",
    "Stationery",
    "Wallets",
];

// These must match your LostItem model
const Statuses = ["all", "active", "claimed", "recovered"];

interface Item {
    _id: string;
    title: string;
    type: "LOST" | "FOUND";
    status?: string;
    imageUrl?: string;
    category?: string;
    location?: string;
    createdAt?: string;
}

interface SearchFilters {
    search: string;
    type: string;
    category: string;
    status: string;
}

interface BrowseResponse {
    items?: Item[];
    pagination?: {
        totalPages?: number;
    };
    message?: string;
}

const Search = () => {
    const [search, setSearch] = useState<string>("");
    const [type, setType] = useState<string>("all");
    const [category, setCategory] = useState<string>("all");
    const [status, setStatus] = useState<string>("active");

    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);

    const fetchItems = async (currentPage: number = 1, filters: Partial<SearchFilters> = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                search: filters.search ?? search,
                type: (filters.type ?? type).toUpperCase(),
                category: (filters.category ?? category).toUpperCase(),
                status: (filters.status ?? status).toUpperCase(),
                page: String(currentPage),
                limit: "12",
            });

            const response = await fetch(
                `${API_URL}/api/items/browse?${params.toString()}`
            );

            const data: BrowseResponse = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load items");
            }

            setItems(data.items || []);
            setTotalPages(data.pagination?.totalPages || 1);
            setPage(currentPage);
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    // Load items automatically when homepage opens
    useEffect(() => {
        fetchItems(1);
    }, []);

    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        fetchItems(1);
    };

    const handleClear = () => {
        setSearch("");
        setType("all");
        setCategory("all");
        setStatus("active");

        fetchItems(1, {
            search: "",
            type: "all",
            category: "all",
            status: "active",
        });
    };

    return (
        <div className="w-full space-y-8">

            {/* Search Filters */}
            <form
                onSubmit={handleSearch}
                className="flex w-full flex-col gap-4 rounded border border-nav bg-box p-4 text-start font-space-mono text-[10px] font-medium uppercase tracking-widest sm:gap-5 sm:p-6 sm:text-[11px] md:tracking-[0.2em] transition duration-250 hover:-translate-y-1 hover:shadow-lg"
            >
                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Search */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="search">Search</label>
                        <input
                            className="w-full rounded border border-nav bg-white px-3 py-2 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-600"
                            type="text"
                            id="search"
                            value={search}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                            placeholder="What are you looking for?"
                        />
                    </div>

                    {/* Type */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="type">Type</label>
                        <select
                            className="w-full rounded border border-nav bg-white px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-600"
                            id="type"
                            value={type}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) => setType(e.target.value)}
                        >
                            {Types.map((value) => (
                                <option key={value} value={value}>
                                    {value.charAt(0).toUpperCase() + value.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Category */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="category">Category</label>
                        <select
                            className="w-full rounded border border-nav bg-white px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-600"
                            id="category"
                            value={category}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) => setCategory(e.target.value)}
                        >
                            {Categories.map((value) => (
                                <option key={value} value={value}>
                                    {value.charAt(0).toUpperCase() + value.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Status */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="status">Status</label>
                        <select
                            className="w-full rounded border border-nav bg-white px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-600"
                            id="status"
                            value={status}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value)}
                        >
                            {Statuses.map((value) => (
                                <option key={value} value={value}>
                                    {value.charAt(0).toUpperCase() + value.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>

                {/* Buttons */}
                <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                    <button
                        type="button"
                        onClick={handleClear}
                        className="w-full rounded px-4 py-2 text-gray-700 uppercase focus:outline-none focus:ring-2 focus:ring-gray-400 sm:w-auto"
                    >
                        Clear
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded bg-gray-800 px-4 py-2 text-white uppercase hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-600 disabled:opacity-50 sm:w-auto"
                    >
                        Search
                    </button>

                </div>
            </form>

            {/* Items Section */}
            <section className="w-full">

                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">
                        Recently Reported Items
                    </h2>

                    <span className="text-xs text-gray-500">
                        {items.length} items
                    </span>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-gray-500">
                        Loading items...
                    </div>
                ) : error ? (
                    <div className="rounded border border-red-200 bg-red-50 p-5 text-center text-red-600">
                        {error}
                    </div>
                ) : items.length === 0 ? (
                    <div className="rounded border border-nav bg-box p-10 text-center text-gray-500">
                        No items found. Try changing your filters.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {items.map((item) => (
                            <Link
                                href={`/pages/item/${item._id}`}
                                key={item._id}
                                className="overflow-hidden rounded border border-nav bg-box transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                            >
                                {/* Image */}
                                <div className="h-48 w-full bg-gray-100">
                                    {item.imageUrl ? (
                                        <img
                                            src={item.imageUrl}
                                            alt={item.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                            No image available
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="space-y-3 p-4">

                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`rounded px-2 py-1 text-[10px] font-bold ${item.type === "LOST"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-green-100 text-green-700"
                                                }`}
                                        >
                                            {item.type}
                                        </span>

                                        <span className="text-[10px] uppercase text-gray-500">
                                            {item.status}
                                        </span>
                                    </div>

                                    <h3 className="truncate text-base font-semibold text-gray-800">
                                        {item.title}
                                    </h3>

                                    <p className="text-xs text-gray-500">
                                        {item.category || "Uncategorized"}
                                    </p>

                                    <p className="truncate text-xs text-gray-500">
                                        Location: {item.location || "Not specified"}
                                    </p>

                                    <p className="text-xs text-gray-400">
                                        {item.createdAt
                                            ? new Date(item.createdAt).toLocaleDateString("en-IN")
                                            : ""}
                                    </p>

                                    <p className="border-t border-nav pt-3 text-xs font-semibold text-amber-700">
                                        View Details →
                                    </p>

                                </div>
                            </Link>
                        ))}

                    </div>
                )}

                {/* Pagination */}
                {!loading && items.length > 0 && totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-4">

                        <button
                            onClick={() => fetchItems(page - 1)}
                            disabled={page <= 1}
                            className="rounded border border-nav bg-white px-4 py-2 text-sm disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span className="text-sm text-gray-600">
                            Page {page} of {totalPages}
                        </span>

                        <button
                            onClick={() => fetchItems(page + 1)}
                            disabled={page >= totalPages}
                            className="rounded border border-nav bg-white px-4 py-2 text-sm disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>
                )}

            </section>
        </div>
    );
};

export default Search;
