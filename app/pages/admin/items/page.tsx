
"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Search,
  Trash2,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  CalendarDays,
  UserRound,
  X,
} from "lucide-react";

import { Auth } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


interface AdminItemReporter {
  name?: string;
  email?: string;
}

interface AdminItem {
  _id: string;
  title: string;
  type: string;
  status: string;
  imageUrl?: string;
  category?: string;
  createdAt?: string | Date | null;
  reportedBy?: AdminItemReporter | null;
}

interface AdminItemsPagination {
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

interface AdminItemsResponse {
  items?: AdminItem[];
  pagination?: Partial<AdminItemsPagination>;
  message?: string;
}

const DEFAULT_ITEMS_PAGINATION: AdminItemsPagination = {
  totalItems: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}


export default function AdminItemsPage() {
  const router = useRouter();

  const [items, setItems] = useState<AdminItem[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<AdminItemsPagination>(DEFAULT_ITEMS_PAGINATION);

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load items
  useEffect(() => {
    let cancelled = false;

    const loadItems = async () => {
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

        const params = new URLSearchParams({
          search,
          type,
          status,
          page: String(page),
          limit: "10",
        });

        const response = await fetch(
          `${API_URL}/api/admin/items?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = (await response.json()) as AdminItemsResponse;

        if (!response.ok) {
          throw new Error(data.message || "Failed to load items");
        }

        if (!cancelled) {
          setItems(data.items || []);
          setPagination({
            ...DEFAULT_ITEMS_PAGINATION,
            ...data.pagination,
          });
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(err, "Unable to load items"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadItems();

    return () => {
      cancelled = true;
    };
  }, [search, type, status, page, refreshKey, router]);

  // Delete item
  const handleDelete = async (item: AdminItem): Promise<void> => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item._id);
      setError("");
      setSuccess("");

      const token = Auth.getToken();

      const response = await fetch(
        `${API_URL}/api/admin/items/${item._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete item");
      }

      setSuccess(data.message || "Item deleted successfully");

      // If the last item on this page was deleted, go back one page.
      if (items.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        setRefreshKey((prev) => prev + 1);
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to delete item"));
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date?: string | Date | null): string => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const changeType = (value: string): void => {
    setType(value);
    setPage(1);
  };

  const changeStatus = (value: string): void => {
    setStatus(value);
    setPage(1);
  };

  const changeSearch = (value: string): void => {
    setSearch(value);
    setPage(1);
  };

  const typeStyle = (itemType: string): string =>
    itemType === "LOST"
      ? "bg-red-100 text-red-700"
      : "bg-green-100 text-green-700";

  const statusStyle = (itemStatus: string): string => {
    const styles: Record<string, string> = {
      ACTIVE: "bg-green-100 text-green-700",
      CLAIMED: "bg-amber-100 text-amber-700",
      RECOVERED: "bg-blue-100 text-blue-700",
    };

    return styles[itemStatus] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-[#F7F3EB]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 py-5">
          <Link
            href="/pages/admin"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#D97757] mb-4"
          >
            <ArrowLeft size={17} />
            Back to Admin Dashboard
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-orange-50 text-[#D97757] p-3 rounded-xl">
                <Package size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Manage Items
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Review all lost and found reports
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setSuccess("");
                setRefreshKey((prev) => prev + 1);
              }}
              disabled={loading}
              className="inline-flex items-center gap-2 border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8">
        {/* Summary */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">
                Total item reports
              </p>
              <h2 className="text-3xl font-bold text-gray-900 mt-2">
                {pagination.totalItems}
              </h2>
            </div>

            <div className="bg-orange-50 text-[#D97757] p-4 rounded-xl">
              <Package size={28} />
            </div>
          </div>
        </section>

        {/* Alerts */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
            <p className="text-sm">{success}</p>
            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Search and Filters */}
        <section className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative md:col-span-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e: ChangeEvent<HTMLInputElement>) => changeSearch(e.target.value)}
                placeholder="Search items..."
                className="w-full border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#D97757]"
              />
            </div>

            <select
              value={type}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => changeType(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="ALL">All Types</option>
              <option value="LOST">Lost Items</option>
              <option value="FOUND">Found Items</option>
            </select>

            <select
              value={status}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => changeStatus(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="CLAIMED">Claimed</option>
              <option value="RECOVERED">Recovered</option>
            </select>
          </div>
        </section>

        {/* Items */}
        <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Item Reports
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Review reports and manage inappropriate listings.
              </p>
            </div>

            <span className="text-xs font-semibold bg-orange-50 text-[#D97757] px-3 py-1.5 rounded-full">
              {pagination.totalItems} Reports
            </span>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-gray-500">
              <Loader2
                className="animate-spin text-[#D97757] mb-3"
                size={30}
              />
              <p className="text-sm">Loading item reports...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <Package
                size={42}
                className="mx-auto text-gray-300 mb-3"
              />
              <h3 className="font-semibold text-gray-700">
                No items found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Item</th>
                      <th className="px-6 py-4 font-semibold">Reporter</th>
                      <th className="px-6 py-4 font-semibold">Type</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Reported</th>
                      <th className="px-6 py-4 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {items.map((item) => (
                      <tr
                        key={item._id}
                        className="hover:bg-gray-50 transition"
                      >
                        {/* Item */}
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3 min-w-56">
                            <div className="w-14 h-14 shrink-0 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Package
                                  size={23}
                                  className="text-gray-400"
                                />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {item.category || "Uncategorized"}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                ID: {item._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Reporter */}
                        <td className="px-6 py-5">
                          <div className="min-w-40">
                            <p className="text-sm font-medium text-gray-800">
                              {item.reportedBy?.name || "Unknown"}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {item.reportedBy?.email || "No email"}
                            </p>
                          </div>
                        </td>

                        {/* Type */}
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold ${typeStyle(item.type)}`}
                          >
                            {item.type}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold ${statusStyle(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap">
                            <CalendarDays size={15} />
                            {formatDate(item.createdAt)}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/pages/item/${item._id}`}
                              title="View item"
                              className="p-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                            >
                              <Eye size={17} />
                            </Link>

                            <button
                              onClick={() => handleDelete(item)}
                              disabled={deletingId !== null}
                              title="Delete item"
                              className="p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50 transition"
                            >
                              {deletingId === item._id ? (
                                <Loader2
                                  size={17}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="border-t border-gray-100 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-gray-500">
                  Page {pagination.currentPage} of{" "}
                  {Math.max(1, pagination.totalPages)}
                  {" · "}
                  {pagination.totalItems} reports
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={page <= 1 || loading}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() =>
                      setPage((prev) =>
                        Math.min(
                          pagination.totalPages || 1,
                          prev + 1
                        )
                      )
                    }
                    disabled={
                      page >= pagination.totalPages || loading
                    }
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <p className="text-xs text-gray-400 mt-5 flex items-center gap-2">
          <UserRound size={14} />
          Only administrators can manage item reports.
        </p>
      </main>
    </div>
  );
}
