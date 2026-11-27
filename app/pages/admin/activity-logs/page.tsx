
"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  Activity,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  User,
  Package,
  ShieldCheck,
  Settings,
  Clock,
} from "lucide-react";
import { Auth } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


type ActivityTargetType = "USER" | "ITEM" | "CLAIM" | "SYSTEM" | string;

interface ActivityLogAdmin {
  name?: string;
  email?: string;
}

interface ActivityLog {
  _id: string;
  action?: string;
  targetType: ActivityTargetType;
  description?: string;
  createdAt?: string | Date | null;
  admin?: ActivityLogAdmin | null;
}

interface ActivityLogsPagination {
  totalLogs: number;
  currentPage: number;
  totalPages: number;
}

interface ActivityLogsResponse {
  logs?: ActivityLog[];
  pagination?: Partial<ActivityLogsPagination>;
  message?: string;
}

const DEFAULT_ACTIVITY_PAGINATION: ActivityLogsPagination = {
  totalLogs: 0,
  currentPage: 1,
  totalPages: 1,
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}


export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [targetType, setTargetType] = useState("ALL");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<ActivityLogsPagination>(DEFAULT_ACTIVITY_PAGINATION);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = Auth.getToken();

      if (!token) {
        setError("Please log in as an administrator.");
        return;
      }

      const params = new URLSearchParams({
        search,
        targetType,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(
        `${API_URL}/api/admin/activity-logs?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = (await response.json()) as ActivityLogsResponse;

      if (!response.ok) {
        throw new Error(data.message || "Failed to load activity logs.");
      }

      setLogs(data.logs || []);
      setPagination({
        ...DEFAULT_ACTIVITY_PAGINATION,
        ...data.pagination,
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Something went wrong."));
    } finally {
      setLoading(false);
    }
  }, [search, targetType, page]);

  useEffect(() => {
    const timer = setTimeout(fetchLogs, 300);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  const getActionIcon = (type: ActivityTargetType) => {
    switch (type) {
      case "USER":
        return <User size={19} />;
      case "ITEM":
        return <Package size={19} />;
      case "CLAIM":
        return <ShieldCheck size={19} />;
      default:
        return <Settings size={19} />;
    }
  };

  const getTypeStyle = (type: ActivityTargetType): string => {
    switch (type) {
      case "USER":
        return "bg-blue-100 text-blue-700";
      case "ITEM":
        return "bg-orange-100 text-orange-700";
      case "CLAIM":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3EB] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/pages/admin"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#71866A] hover:text-[#D97757]"
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-space-mono text-xs uppercase tracking-[0.2em] text-[#B78636]">
                Administration
              </p>

              <h1 className="mt-2 font-fraunces text-3xl font-bold text-[#302D29] sm:text-4xl">
                Activity Logs
              </h1>

              <p className="mt-2 text-sm text-[#77716A]">
                Track important administrative actions across FoundIt.
              </p>
            </div>

            <button
              onClick={fetchLogs}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DED6C9] bg-white px-4 py-3 text-sm font-semibold text-[#302D29] transition hover:bg-[#F0E9DD] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="mb-6 rounded-2xl border border-[#E6DED2] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-[#F5E9DF] p-4 text-[#D97757]">
              <Activity size={25} />
            </div>

            <div>
              <p className="text-sm text-[#77716A]">
                Total recorded activities
              </p>
              <h2 className="mt-1 font-fraunces text-3xl font-bold text-[#302D29]">
                {pagination.totalLogs}
              </h2>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-[#E6DED2] bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A49B90]"
              />

              <input
                type="text"
                value={search}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search admin, action or description..."
                className="w-full rounded-xl border border-[#E6DED2] bg-[#FCFAF6] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#D97757]"
              />
            </div>

            <select
              value={targetType}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                setTargetType(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E6DED2] bg-[#FCFAF6] px-4 py-3 text-sm outline-none focus:border-[#D97757]"
            >
              <option value="ALL">All Activities</option>
              <option value="USER">User Activities</option>
              <option value="ITEM">Item Activities</option>
              <option value="CLAIM">Claim Activities</option>
              <option value="SYSTEM">System Activities</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Activity list */}
        <div className="overflow-hidden rounded-2xl border border-[#E6DED2] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E6DED2] px-5 py-4">
            <h2 className="font-fraunces text-xl font-semibold text-[#302D29]">
              Recent Activities
            </h2>

            <span className="font-space-mono text-xs text-[#898176]">
              {pagination.totalLogs} RECORDS
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-[#77716A]">
              Loading activity logs...
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center">
              <Activity
                size={38}
                className="mx-auto mb-3 text-[#B8AEA0]"
              />

              <p className="font-semibold text-[#302D29]">
                No activities found
              </p>

              <p className="mt-1 text-sm text-[#898176]">
                Administrative activities will appear here when recorded.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEE8DF]">
              {logs.map((log) => (
                <div
                  key={log._id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-[#FCFAF6] sm:flex-row sm:items-start"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${getTypeStyle(
                      log.targetType
                    )}`}
                  >
                    {getActionIcon(log.targetType)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#302D29]">
                        {log.action?.replaceAll("_", " ") || "Activity"}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 font-space-mono text-[10px] font-bold ${getTypeStyle(
                          log.targetType
                        )}`}
                      >
                        {log.targetType}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
                      {log.description || "No description available."}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#898176]">
                      <span className="inline-flex items-center gap-1.5">
                        <User size={13} />
                        {log.admin?.name || "Admin unavailable"}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} />
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString("en-IN")
                          : "Date unavailable"}
                      </span>
                    </div>

                    {log.admin?.email && (
                      <p className="mt-1 text-xs text-[#A49B90]">
                        {log.admin.email}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && logs.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-[#E6DED2] px-5 py-4 sm:flex-row">
              <p className="text-xs text-[#898176]">
                Page {pagination.currentPage} of{" "}
                {Math.max(1, pagination.totalPages)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-[#DED6C9] p-2 text-[#302D29] transition hover:bg-[#F0E9DD] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={() =>
                    setPage((prev) =>
                      Math.min(pagination.totalPages || 1, prev + 1)
                    )
                  }
                  disabled={page >= pagination.totalPages}
                  className="rounded-lg border border-[#DED6C9] p-2 text-[#302D29] transition hover:bg-[#F0E9DD] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
