
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Package,
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { Api } from "@/lib/api";
import { Auth } from "@/lib/auth";

export default function FoundNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await Api.getReceivedFoundNotifications();
      setNotifications(response.notifications || []);
    } catch (err) {
      setError(err.message || "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!Auth.getToken()) {
      setError("Please log in to view your found-item notifications.");
      setLoading(false);
      return;
    }

    loadNotifications();
  }, []);

  const updateStatus = async (notificationId, status) => {
    try {
      setUpdatingId(notificationId);
      setError("");

      await Api.updateFoundNotificationStatus(notificationId, status);

      await loadNotifications();
    } catch (err) {
      setError(err.message || "Unable to update notification");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const pendingCount = notifications.filter(
    (notification) => notification.status === "PENDING"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F3EB]">
        <Loader2 className="w-9 h-9 animate-spin text-[#D97757]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F3EB] px-4 py-8 sm:px-6">
      <div className="max-w-5xl mx-auto">

        <Link
          href="/pages/dashboardpage"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#D97757] mb-7"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Bell className="text-[#D97757]" size={24} />
              <h1 className="text-3xl font-bold text-gray-900">
                Found Notifications
              </h1>
            </div>

            <p className="text-gray-500">
              People who have reported finding your lost items.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl px-5 py-3">
            <p className="text-xs text-gray-500">Awaiting your attention</p>
            <p className="text-2xl font-bold text-[#D97757]">
              {pendingCount}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 flex gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
            <Package size={48} className="mx-auto mb-4 text-gray-300" />

            <h2 className="text-xl font-bold text-gray-800 mb-2">
              No Found Notifications Yet
            </h2>

            <p className="text-gray-500 mb-6">
              When someone finds an item you reported as lost, their
              notification will appear here.
            </p>

            <Link
              href="/pages/my-items"
              className="inline-flex bg-[#D97757] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#c56648]"
            >
              View My Items
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {notifications.map((notification) => {
              const finder = notification.finder;
              const item = notification.item;

              return (
                <article
                  key={notification._id}
                  className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                      <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1.5 rounded-full">
                        Someone found your item
                      </span>

                      <h2 className="text-xl font-bold text-gray-900 mt-3">
                        {item?.title || "Your lost item"}
                      </h2>
                    </div>

                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                        notification.status === "PENDING"
                          ? "bg-amber-100 text-amber-700"
                          : notification.status === "CONTACTED"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {notification.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div className="flex gap-3">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                        <Package className="text-green-700" />
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Item</p>
                        <p className="font-semibold text-gray-800">
                          {item?.title || "Item unavailable"}
                        </p>

                        <Link
                          href={`/pages/item/${item?._id}`}
                          className="text-sm text-indigo-600 hover:underline"
                        >
                          View item report
                        </Link>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <Clock className="text-indigo-600" />
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Notification received
                        </p>
                        <p className="font-medium text-gray-800">
                          {formatDate(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-gray-50 border border-gray-200 p-4">
                    <p className="text-sm font-semibold text-gray-800 mb-2">
                      Message from {finder?.name || "the finder"}
                    </p>

                    <p className="text-sm text-gray-600 whitespace-pre-line">
                      {notification.message}
                    </p>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-sm font-bold text-gray-800 mb-3">
                      Finder Contact Details
                    </h3>

                    <div className="flex flex-col sm:flex-row gap-4">
                      {finder?.email && (
                        <a
                          href={`mailto:${finder.email}`}
                          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline break-all"
                        >
                          <Mail size={17} />
                          {finder.email}
                        </a>
                      )}

                      {finder?.phone && (
                        <a
                          href={`tel:${finder.phone}`}
                          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
                        >
                          <Phone size={17} />
                          {finder.phone}
                        </a>
                      )}

                      {!finder?.email && !finder?.phone && (
                        <p className="text-sm text-gray-500">
                          No contact details provided.
                        </p>
                      )}
                    </div>
                  </div>

                  {notification.status !== "RESOLVED" && (
                    <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap gap-3">
                      {notification.status === "PENDING" && (
                        <button
                          onClick={() =>
                            updateStatus(notification._id, "CONTACTED")
                          }
                          disabled={updatingId !== null}
                          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {updatingId === notification._id
                            ? "Updating..."
                            : "Mark as Contacted"}
                        </button>
                      )}

                      <button
                        onClick={() =>
                          updateStatus(notification._id, "RESOLVED")
                        }
                        disabled={updatingId !== null}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={17} />
                        Mark as Resolved
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
