
"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Search,
  ShieldCheck,
  UserRound,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Loader2,
  CalendarDays,
  Mail,
  Phone,
} from "lucide-react";

import { Auth } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


type UserRole = "admin" | "user" | string;

interface AdminUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  createdAt?: string | Date | null;
}

interface AdminUsersPagination {
  totalUsers: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

interface AdminUsersResponse {
  users?: AdminUser[];
  pagination?: Partial<AdminUsersPagination>;
  message?: string;
}

interface AdminUserActionResponse {
  message?: string;
}

const DEFAULT_USERS_PAGINATION: AdminUsersPagination = {
  totalUsers: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}


export default function AdminUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<AdminUsersPagination>(DEFAULT_USERS_PAGINATION);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentUser = Auth.getUser();
  const currentUserId = currentUser?._id || currentUser?.id;

  // Load users from backend
  const loadUsers = async (): Promise<void> => {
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
        role,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = (await response.json()) as AdminUsersResponse;

      if (!response.ok) {
        throw new Error(data.message || "Failed to load users");
      }

      setUsers(data.users || []);
      setPagination({
        ...DEFAULT_USERS_PAGINATION,
        ...data.pagination,
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Unable to load users"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search, role, page]);

  // Change user role
  const handleRoleChange = async (user: AdminUser): Promise<void> => {
    const newRole = user.role === "admin" ? "user" : "admin";

    const confirmed = window.confirm(
      `Are you sure you want to change ${user.name}'s role to ${newRole.toUpperCase()}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);
      setError("");
      setSuccess("");

      const token = Auth.getToken();

      const response = await fetch(
        `${API_URL}/api/admin/users/${user._id}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            role: newRole,
          }),
        }
      );

      const data = (await response.json()) as AdminUsersResponse;

      if (!response.ok) {
        throw new Error(data.message || "Failed to update user role");
      }

      setSuccess(data.message || "User role updated successfully");

      await loadUsers();
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to update user role"));
    } finally {
      setUpdatingId(null);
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

  const handleSearchChange = (value: string): void => {
    setSearch(value);
    setPage(1);
  };

  const handleRoleFilter = (value: string): void => {
    setRole(value);
    setPage(1);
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
                <Users size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Manage Users
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  View and manage registered accounts
                </p>
              </div>
            </div>

            <button
              onClick={loadUsers}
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
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500 font-medium">
                Total registered users
              </p>

              <h2 className="text-3xl font-bold text-gray-900 mt-2">
                {pagination.totalUsers}
              </h2>
            </div>

            <div className="bg-blue-50 text-blue-700 p-4 rounded-xl">
              <Users size={28} />
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Search and Filter */}
        <section className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e: ChangeEvent<HTMLInputElement>) => handleSearchChange(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full border border-gray-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#D97757]"
              />
            </div>

            <select
              value={role}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => handleRoleFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="ALL">All Roles</option>
              <option value="user">Regular Users</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </section>

        {/* Users Table */}
        <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Registered Accounts
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Manage user permissions and account roles.
              </p>
            </div>

            <span className="text-xs font-semibold bg-orange-50 text-[#D97757] px-3 py-1.5 rounded-full">
              {pagination.totalUsers} Users
            </span>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="animate-spin text-[#D97757] mb-3" size={30} />
              <p className="text-sm">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 text-center">
              <Users size={42} className="mx-auto text-gray-300 mb-3" />
              <h3 className="font-semibold text-gray-700">
                No users found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">User</th>
                      <th className="px-6 py-4 font-semibold">Contact</th>
                      <th className="px-6 py-4 font-semibold">Role</th>
                      <th className="px-6 py-4 font-semibold">Joined</th>
                      <th className="px-6 py-4 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {users.map((user) => {
                      const isCurrentUser =
                        String(user._id) === String(currentUserId);

                      return (
                        <tr
                          key={user._id}
                          className="hover:bg-gray-50 transition"
                        >
                          {/* User */}
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3 min-w-52">
                              <div className="w-10 h-10 rounded-full bg-orange-50 text-[#D97757] flex items-center justify-center shrink-0">
                                <UserRound size={20} />
                              </div>

                              <div>
                                <p className="font-semibold text-gray-900">
                                  {user.name}
                                  {isCurrentUser && (
                                    <span className="ml-2 text-xs text-gray-400">
                                      (You)
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  ID: {user._id.slice(-8)}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Contact */}
                          <td className="px-6 py-5">
                            <div className="space-y-2 min-w-48">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Mail size={15} className="text-gray-400" />
                                {user.email}
                              </div>

                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Phone size={15} className="text-gray-400" />
                                {user.phone || "Not provided"}
                              </div>
                            </div>
                          </td>

                          {/* Role */}
                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                user.role === "admin"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              {user.role === "admin" ? (
                                <ShieldCheck size={14} />
                              ) : (
                                <UserRound size={14} />
                              )}

                              {user.role?.toUpperCase()}
                            </span>
                          </td>

                          {/* Joined */}
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap">
                              <CalendarDays size={16} />
                              {formatDate(user.createdAt)}
                            </div>
                          </td>

                          {/* Action */}
                          <td className="px-6 py-5">
                            {isCurrentUser ? (
                              <span className="text-xs text-gray-400">
                                Current account
                              </span>
                            ) : (
                              <button
                                onClick={() => handleRoleChange(user)}
                                disabled={updatingId !== null}
                                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                                  user.role === "admin"
                                    ? "bg-red-50 text-red-700 hover:bg-red-100"
                                    : "bg-green-50 text-green-700 hover:bg-green-100"
                                }`}
                              >
                                {updatingId === user._id ? (
                                  <span className="inline-flex items-center gap-2">
                                    <Loader2 size={14} className="animate-spin" />
                                    Updating...
                                  </span>
                                ) : user.role === "admin" ? (
                                  "Remove Admin"
                                ) : (
                                  "Make Admin"
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="border-t border-gray-100 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-gray-500">
                  Page {pagination.currentPage} of{" "}
                  {Math.max(1, pagination.totalPages)}
                  {" · "}
                  {pagination.totalUsers} users
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={page <= 1 || loading}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() =>
                      setPage((prev) =>
                        Math.min(pagination.totalPages || 1, prev + 1)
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
      </main>
    </div>
  );
}
