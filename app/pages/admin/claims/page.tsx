
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import { Auth } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalClaims: 0,
    totalPages: 1,
    currentPage: 1,
  });

  const fetchClaims = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = Auth.getToken();

      if (!token) {
        setError("Please log in as an admin.");
        return;
      }

      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(
        `${API_URL}/api/admin/claims?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load claims.");
      }

      setClaims(data.claims || []);
      setPagination(
        data.pagination || {
          totalClaims: 0,
          totalPages: 1,
          currentPage: 1,
        }
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClaims();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchClaims]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const statusStyle = (value) => {
    switch (value) {
      case "APPROVED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const StatusIcon = ({ value }) => {
    if (value === "APPROVED") {
      return <CheckCircle size={14} />;
    }

    if (value === "REJECTED") {
      return <XCircle size={14} />;
    }

    return <Clock size={14} />;
  };

  const stats = [
    {
      label: "Total Claims",
      value: pagination.totalClaims,
      icon: ClipboardList,
    },
    {
      label: "Pending",
      value: claims.filter((claim) => claim.status === "PENDING").length,
      icon: Clock,
    },
    {
      label: "Approved",
      value: claims.filter((claim) => claim.status === "APPROVED").length,
      icon: CheckCircle,
    },
    {
      label: "Rejected",
      value: claims.filter((claim) => claim.status === "REJECTED").length,
      icon: XCircle,
    },
  ];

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
                Manage Claims
              </h1>

              <p className="mt-2 text-sm text-[#77716A]">
                Monitor claims submitted for found items.
              </p>
            </div>

            <button
              onClick={fetchClaims}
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

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E6DED2] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#77716A]">{stat.label}</p>
                  <Icon size={19} className="text-[#D97757]" />
                </div>

                <p className="mt-3 font-fraunces text-3xl font-bold text-[#302D29]">
                  {stat.value}
                </p>
              </div>
            );
          })}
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
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search item title, claimant name or email..."
                className="w-full rounded-xl border border-[#E6DED2] bg-[#FCFAF6] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#D97757]"
              />
            </div>

            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="rounded-xl border border-[#E6DED2] bg-[#FCFAF6] px-4 py-3 text-sm outline-none focus:border-[#D97757]"
            >
              <option value="ALL">All Claims</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Claims */}
        <div className="overflow-hidden rounded-2xl border border-[#E6DED2] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E6DED2] px-5 py-4">
            <h2 className="font-fraunces text-xl font-semibold text-[#302D29]">
              All Claims
            </h2>

            <span className="font-space-mono text-xs text-[#898176]">
              {pagination.totalClaims} RECORDS
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-[#77716A]">
              Loading claims...
            </div>
          ) : claims.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardList
                size={38}
                className="mx-auto mb-3 text-[#B8AEA0]"
              />

              <p className="font-semibold text-[#302D29]">
                No claims found
              </p>

              <p className="mt-1 text-sm text-[#898176]">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEE8DF]">
              {claims.map((claim) => (
                <div
                  key={claim._id}
                  className="p-5 transition hover:bg-[#FCFAF6]"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                    {/* Claim details */}
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5E9DF] text-[#D97757]">
                        <ClipboardList size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-[#302D29]">
                            {claim.item?.title || "Item no longer available"}
                          </h3>

                          {claim.item?.type && (
                            <span className="rounded-full bg-[#F0E9DD] px-2.5 py-1 font-space-mono text-[10px] font-bold text-[#766A5C]">
                              {claim.item.type}
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
                          {claim.description || "No description provided."}
                        </p>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="font-space-mono text-[10px] uppercase tracking-wider text-[#A49B90]">
                              Claimant
                            </p>

                            <p className="mt-1 text-sm font-semibold text-[#302D29]">
                              {claim.claimant?.name || "User unavailable"}
                            </p>

                            <p className="text-xs text-[#898176]">
                              {claim.claimant?.email || "No email available"}
                            </p>

                            {claim.claimant?.phone && (
                              <p className="text-xs text-[#898176]">
                                {claim.claimant.phone}
                              </p>
                            )}
                          </div>

                          <div>
                            <p className="font-space-mono text-[10px] uppercase tracking-wider text-[#A49B90]">
                              Submitted
                            </p>

                            <p className="mt-1 text-sm text-[#302D29]">
                              {claim.createdAt
                                ? new Date(claim.createdAt).toLocaleString()
                                : "Date unavailable"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status and actions */}
                    <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(
                          claim.status
                        )}`}
                      >
                        <StatusIcon value={claim.status} />
                        {claim.status}
                      </span>

                      {claim.item?._id && (
                        <Link
                          href={`/pages/item/${claim.item._id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#DED6C9] px-3 py-2 text-xs font-semibold text-[#71866A] transition hover:border-[#71866A] hover:bg-[#F4F7F1]"
                        >
                          View Item
                          <ExternalLink size={13} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && claims.length > 0 && (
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
