
"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    MapPin,
    CalendarDays,
    Tag,
    Palette,
    Package,
    UserRound,
    Mail,
    Phone,
    CheckCircle2,
    Clock3,
    Send,
    Loader2,
    AlertCircle,
    ShieldCheck,
    Sparkles,
    ArrowUpRight,
} from "lucide-react";

import { Api } from "@/lib/api";
import { Auth } from "@/lib/auth";

type ItemStatus = "ACTIVE" | "CLAIMED" | "RECOVERED";
type ItemType = "LOST" | "FOUND";
type ClaimStatus = "PENDING" | "APPROVED" | "REJECTED";

interface Person {
    _id?: string;
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
}

interface Item {
    _id: string;
    title: string;
    type: ItemType;
    status: ItemStatus;
    imageUrl?: string;
    description?: string;
    category?: string;
    brand?: string;
    color?: string;
    location?: string;
    date?: string;
    createdAt?: string;
    reportedBy?: Person | string;
}

interface Claim {
    _id: string;
    item?: string | { _id?: string };
    claimant?: Person;
    status: ClaimStatus | string;
    description?: string;
}

interface PotentialMatch {
    _id: string;
    title?: string;
    type: ItemType;
    imageUrl?: string;
    category?: string;
    brand?: string;
    color?: string;
    matchScore?: number;
    matchReasons?: string[];
}

interface ItemDetailsResponse {
    item: Item;
}

interface ClaimsResponse {
    claims?: Claim[];
    receivedClaims?: Claim[];
}

interface MatchesResponse {
    matches?: PotentialMatch[];
}

interface ActionResponse {
    message?: string;
    item?: Item;
}

interface DetailProps {
    icon: ReactNode;
    label: string;
    value?: string | number | null;
}

export default function ItemDetails() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [item, setItem] = useState<Item | null>(null);
    const [currentUser, setCurrentUser] = useState<Person | null>(null);
    const [claims, setClaims] = useState<Claim[]>([]);
    const [matches, setMatches] = useState<PotentialMatch[]>([]);
    const [matchesLoading, setMatchesLoading] = useState<boolean>(false);
    const [matchesError, setMatchesError] = useState<string>("");

    const [claimDescription, setClaimDescription] = useState<string>("");
    const [foundMessage, setFoundMessage] = useState<string>("");
    const [foundNotificationSent, setFoundNotificationSent] = useState<boolean>(false);
    const [sendingFoundNotification, setSendingFoundNotification] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [updatingClaim, setUpdatingClaim] = useState<string | null>(null);
    const [recovering, setRecovering] = useState<boolean>(false);

    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [authRequired, setAuthRequired] = useState<boolean>(false);

    const loadPotentialMatches = async (itemId: string) => {
        try {
            setMatchesLoading(true);
            setMatchesError("");

            const response = (await Api.getPotentialMatches(itemId)) as MatchesResponse;
            setMatches(response.matches || []);
        } catch (err: unknown) {
            setMatches([]);
            setMatchesError(err instanceof Error ? err.message : "Unable to load potential matches");
        } finally {
            setMatchesLoading(false);
        }
    };

    const loadItemDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const token = Auth.getToken();

            if (!token) {
                setAuthRequired(true);
                return;
            }

            setAuthRequired(false);

            const user = Auth.getUser();
            setCurrentUser(user);

            const response = (await Api.getItemById(id)) as ItemDetailsResponse;
            const itemData = response.item;

            setItem(itemData);

            // Find reports of the opposite type that may describe the same item.
            if (itemData.status === "ACTIVE") {
                await loadPotentialMatches(id);
            } else {
                setMatches([]);
                setMatchesError("");
            }

            const uploaderId =
                typeof itemData.reportedBy === "object" && itemData.reportedBy !== null
                    ? itemData.reportedBy._id
                    : itemData.reportedBy;

            const currentUserId = user?._id || user?.id;

            // Only fetch received claims for the report owner.
            if (
                currentUserId &&
                String(currentUserId) === String(uploaderId)
            ) {
                try {
                    const claimsResponse = (await Api.getReceivedClaims()) as ClaimsResponse;

                    const receivedClaims =
                        claimsResponse.claims ||
                        claimsResponse.receivedClaims ||
                        [];

                    const itemClaims = receivedClaims.filter(
                        (claim) =>
                            String(
                                typeof claim.item === "object" && claim.item !== null
                                    ? claim.item._id
                                    : claim.item
                            ) === String(id)
                    );

                    setClaims(itemClaims);
                } catch (claimError: unknown) {
                    console.error("Claims loading error:", claimError);
                }
            } else {
                setClaims([]);
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Unable to load item details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            loadItemDetails();
        }
    }, [id]);

    const uploader =
        typeof item?.reportedBy === "object" && item.reportedBy !== null
            ? item.reportedBy
            : undefined;

    const uploaderId =
        typeof item?.reportedBy === "string"
            ? item.reportedBy
            : uploader?._id;

    const currentUserId = currentUser?._id || currentUser?.id;

    const isOwner =
        currentUserId &&
        uploaderId &&
        String(currentUserId) === String(uploaderId);

    const isAdmin = currentUser?.role === "admin";

    const canManage = isOwner || isAdmin;

    const handleClaimSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!claimDescription.trim()) {
            setError("Please explain why you believe this item is yours.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const response = (await Api.createClaim(
                id,
                claimDescription.trim()
            )) as ActionResponse;

            setSuccess(
                response.message || "Your claim was submitted successfully!"
            );

            setClaimDescription("");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to submit claim");
        } finally {
            setSubmitting(false);
        }
    };


    const handleFoundNotificationSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!foundMessage.trim()) {
            setError("Please explain where or when you found this item.");
            return;
        }

        try {
            setSendingFoundNotification(true);
            setError("");
            setSuccess("");

            const response = (await Api.createFoundNotification(
                id,
                foundMessage.trim()
            )) as ActionResponse;

            setSuccess(
                response.message || "The owner has been notified successfully!"
            );

            setFoundMessage("");
            setFoundNotificationSent(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to notify the owner");
        } finally {
            setSendingFoundNotification(false);
        }
    };


    const handleRecovered = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this item as recovered?"
        );

        if (!confirmed) return;

        try {
            setRecovering(true);
            setError("");
            setSuccess("");

            const response = (await Api.markItemRecovered(id)) as ActionResponse;

            if (response.item) {
                setItem(response.item);
            }

            setSuccess("Item marked as recovered successfully!");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to update item");
        } finally {
            setRecovering(false);
        }
    };

    const handleClaimStatus = async (claimId: string, status: ClaimStatus) => {
        try {
            setUpdatingClaim(claimId);
            setError("");
            setSuccess("");

            const response = (await Api.updateClaimStatus(
                claimId,
                status
            )) as ActionResponse;

            setSuccess(
                response.message ||
                `Claim ${status.toLowerCase()} successfully!`
            );

            await loadItemDetails();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to update claim");
        } finally {
            setUpdatingClaim(null);
        }
    };

    const formatDate = (date: string | undefined | null): string => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const statusStyle: Record<ItemStatus, string> = {
        ACTIVE: "bg-green-100 text-green-700",
        CLAIMED: "bg-amber-100 text-amber-700",
        RECOVERED: "bg-blue-100 text-blue-700",
    };

    const typeStyle =
        item?.type === "LOST"
            ? "bg-red-100 text-red-700"
            : "bg-green-100 text-green-700";

    // Authentication required
    if (authRequired) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 max-w-md w-full text-center">
                    <ShieldCheck className="w-14 h-14 text-indigo-600 mx-auto mb-4" />

                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Login Required
                    </h1>

                    <p className="text-gray-500 mb-6">
                        Please log in to view item details and uploader contact information.
                    </p>

                    <Link
                        href={`/pages/loginpage?redirect=/pages/item/${id}`}
                        className="inline-flex items-center justify-center bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
                    >
                        Login to Continue
                    </Link>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-9 h-9 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (error && !item) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl p-8 shadow-sm text-center max-w-md w-full">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />

                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                        Unable to Load Item
                    </h2>

                    <p className="text-gray-500 mb-6">{error}</p>

                    <button
                        onClick={() => router.back()}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!item) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <Link
                        href="/pages/browse"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition"
                    >
                        <ArrowLeft size={18} />
                        Back to Browse Items
                    </Link>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Alerts */}
                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 rounded-xl bg-green-50 border border-green-200 p-4 text-green-700">
                        {success}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Main Item Information */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Image */}
                        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                            <div className="bg-gray-100 h-72 sm:h-[420px] flex items-center justify-center">
                                {item.imageUrl ? (
                                    <img
                                        src={item.imageUrl}
                                        alt={item.title}
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <Package size={64} className="mx-auto mb-3" />
                                        <p>No image available</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Item Details */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">

                            <div className="flex flex-wrap items-center gap-3 mb-5">
                                <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${typeStyle}`}>
                                    {item.type}
                                </span>

                                <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${statusStyle[item.status] || "bg-gray-100 text-gray-700"}`}>
                                    {item.status}
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                                {item.title}
                            </h1>

                            <p className="text-gray-600 leading-7 whitespace-pre-line">
                                {item.description || "No description provided."}
                            </p>

                            <div className="border-t border-gray-100 mt-7 pt-7">
                                <h2 className="text-lg font-bold text-gray-900 mb-5">
                                    Item Information
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                                    <Detail
                                        icon={<Tag size={19} />}
                                        label="Category"
                                        value={item.category}
                                    />

                                    <Detail
                                        icon={<Package size={19} />}
                                        label="Brand"
                                        value={item.brand}
                                    />

                                    <Detail
                                        icon={<Palette size={19} />}
                                        label="Color"
                                        value={item.color}
                                    />

                                    <Detail
                                        icon={<MapPin size={19} />}
                                        label="Location"
                                        value={item.location}
                                    />

                                    <Detail
                                        icon={<CalendarDays size={19} />}
                                        label={item.type === "LOST" ? "Date Lost" : "Date Found"}
                                        value={formatDate(item.date)}
                                    />

                                    <Detail
                                        icon={<Clock3 size={19} />}
                                        label="Reported On"
                                        value={formatDate(item.createdAt)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Potential Matches */}
                        {item.status === "ACTIVE" && (
                            <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
                                <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Sparkles size={19} className="text-amber-500" />
                                            <h2 className="text-xl font-bold text-gray-900">
                                                Potential Matches
                                            </h2>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            Reports of the opposite type that may describe the same item.
                                        </p>
                                    </div>

                                    {matches.length > 0 && (
                                        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                            {matches.length} suggestion{matches.length === 1 ? "" : "s"}
                                        </span>
                                    )}
                                </div>

                                {matchesLoading ? (
                                    <div className="flex items-center justify-center gap-3 rounded-xl bg-gray-50 py-8 text-sm text-gray-500">
                                        <Loader2 size={19} className="animate-spin text-indigo-600" />
                                        Checking similar reports...
                                    </div>
                                ) : matchesError ? (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                        {matchesError}
                                    </div>
                                ) : matches.length === 0 ? (
                                    <div className="rounded-xl bg-gray-50 px-5 py-8 text-center">
                                        <Package size={34} className="mx-auto mb-3 text-gray-400" />
                                        <p className="font-semibold text-gray-700">
                                            No potential matches found
                                        </p>
                                        <p className="mt-1 text-sm text-gray-500">
                                            We'll show suggestions here if similar {item.type === "LOST" ? "found" : "lost"} reports are available.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {matches.map((match) => (
                                            <article
                                                key={match._id}
                                                className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row"
                                            >
                                                <div className="h-36 shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:w-36">
                                                    {match.imageUrl ? (
                                                        <img
                                                            src={match.imageUrl}
                                                            alt={match.title || "Potential matching item"}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full min-h-36 items-center justify-center text-gray-400">
                                                            <Package size={38} />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${match.type === "FOUND"
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-700"
                                                            }`}>
                                                            {match.type}
                                                        </span>

                                                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                                            Match score: {match.matchScore}/100
                                                        </span>
                                                    </div>

                                                    <h3 className="mt-3 text-lg font-bold text-gray-900">
                                                        {match.title}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {match.category || "Uncategorized"}
                                                        {match.brand ? ` · ${match.brand}` : ""}
                                                        {match.color ? ` · ${match.color}` : ""}
                                                    </p>

                                                    {match.matchReasons?.length > 0 && (
                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            {match.matchReasons.map((reason) => (
                                                                <span
                                                                    key={reason}
                                                                    className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-medium text-amber-800"
                                                                >
                                                                    {reason}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    <Link
                                                        href={`/pages/item/${match._id}`}
                                                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        View Matching Report
                                                        <ArrowUpRight size={16} />
                                                    </Link>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}

                                <p className="mt-4 text-[11px] leading-5 text-gray-400">
                                    Match scores are similarity estimates, not confirmation that two reports refer to the same physical item. Verify identifying details with the reporter.
                                </p>
                            </section>
                        )}

                        {/* Claim Form */}
                        {!isOwner &&
                            item.type === "FOUND" &&
                            item.status === "ACTIVE" && (
                                <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
                                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                                        Is this your item?
                                    </h2>

                                    <p className="text-gray-500 mb-6">
                                        Submit a claim and provide details that can help the reporter verify ownership.
                                    </p>

                                    <form onSubmit={handleClaimSubmit}>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Explain why this item belongs to you
                                        </label>

                                        <textarea
                                            value={claimDescription}
                                            onChange={(e) =>
                                                setClaimDescription(e.target.value)
                                            }
                                            rows={5}
                                            placeholder="Mention identifying details, stickers, marks, contents, or other information..."
                                            className="w-full border border-gray-300 rounded-xl p-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                                            required
                                        />

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="mt-4 inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60 transition"
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 size={18} className="animate-spin" />
                                                    Submitting...
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={18} />
                                                    Submit Claim
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            )}


                        {/* I Found This Item Form */}
                        {!isOwner &&
                            item.type === "LOST" &&
                            item.status === "ACTIVE" &&
                            !foundNotificationSent && (
                                <div className="bg-white rounded-2xl border border-green-200 p-6 sm:p-8">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Sparkles className="text-green-600" size={22} />
                                        <h2 className="text-xl font-bold text-gray-900">
                                            Did You Find This Item?
                                        </h2>
                                    </div>

                                    <p className="text-gray-500 mb-6">
                                        If you have found this item, let the owner know. They can
                                        contact you to arrange its return.
                                    </p>

                                    <form onSubmit={handleFoundNotificationSubmit}>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Where and when did you find it?
                                        </label>

                                        <textarea
                                            value={foundMessage}
                                            onChange={(e) => setFoundMessage(e.target.value)}
                                            rows={4}
                                            placeholder="Describe where you found the item, when you found it, and where it is currently kept..."
                                            className="w-full border border-gray-300 rounded-xl p-4 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                                            required
                                        />

                                        <button
                                            type="submit"
                                            disabled={sendingFoundNotification}
                                            className="mt-4 inline-flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 disabled:opacity-60 transition"
                                        >
                                            {sendingFoundNotification ? (
                                                <>
                                                    <Loader2 size={18} className="animate-spin" />
                                                    Notifying Owner...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 size={18} />
                                                    I Found This Item
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            )}


                        {/* Item Owner Claim Management */}
                        {isOwner && (
                            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
                                <h2 className="text-xl font-bold text-gray-900 mb-2">
                                    Received Claims
                                </h2>

                                <p className="text-gray-500 mb-6">
                                    Review claims submitted by people who believe this item belongs to them.
                                </p>

                                {claims.length === 0 ? (
                                    <div className="text-center py-8 bg-gray-50 rounded-xl">
                                        <Package className="w-10 h-10 text-gray-400 mx-auto mb-3" />

                                        <p className="font-medium text-gray-700">
                                            No pending claims
                                        </p>

                                        <p className="text-sm text-gray-500 mt-1">
                                            New claims will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-5">
                                        {claims.map((claim) => (
                                            <div
                                                key={claim._id}
                                                className="border border-gray-200 rounded-xl p-5"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                                    <h3 className="font-semibold text-gray-900">
                                                        {claim.claimant?.name || "Claimant"}
                                                    </h3>

                                                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-700">
                                                        {claim.status}
                                                    </span>
                                                </div>

                                                <p className="text-sm text-gray-600 leading-6 whitespace-pre-line">
                                                    {claim.description}
                                                </p>

                                                {/* Claimant Contact Information */}
                                                <div className="mt-4 rounded-xl bg-gray-50 border border-gray-200 p-4">
                                                    <h4 className="text-sm font-semibold text-gray-800 mb-3">
                                                        Claimant Contact Details
                                                    </h4>

                                                    <div className="space-y-3">
                                                        {/* Email */}
                                                        <div className="flex items-start gap-3">
                                                            <Mail size={17} className="text-indigo-500 mt-0.5" />

                                                            <div className="min-w-0">
                                                                <p className="text-xs text-gray-500 mb-1">
                                                                    Email Address
                                                                </p>

                                                                {claim.claimant?.email ? (
                                                                    <a
                                                                        href={`mailto:${claim.claimant.email}`}
                                                                        className="text-sm font-medium text-indigo-600 break-all hover:underline"
                                                                    >
                                                                        {claim.claimant.email}
                                                                    </a>
                                                                ) : (
                                                                    <p className="text-sm text-gray-500">
                                                                        Not provided
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Phone */}
                                                        <div className="flex items-start gap-3">
                                                            <Phone size={17} className="text-indigo-500 mt-0.5" />

                                                            <div>
                                                                <p className="text-xs text-gray-500 mb-1">
                                                                    Phone Number
                                                                </p>

                                                                {claim.claimant?.phone ? (
                                                                    <a
                                                                        href={`tel:${claim.claimant.phone}`}
                                                                        className="text-sm font-medium text-indigo-600 hover:underline"
                                                                    >
                                                                        {claim.claimant.phone}
                                                                    </a>
                                                                ) : (
                                                                    <p className="text-sm text-gray-500">
                                                                        Not provided
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-3 mt-5">
                                                    <button
                                                        onClick={() =>
                                                            handleClaimStatus(
                                                                claim._id,
                                                                "APPROVED"
                                                            )
                                                        }
                                                        disabled={updatingClaim !== null}
                                                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        {updatingClaim === claim._id
                                                            ? "Updating..."
                                                            : "Approve"}
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleClaimStatus(
                                                                claim._id,
                                                                "REJECTED"
                                                            )
                                                        }
                                                        disabled={updatingClaim !== null}
                                                        className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">

                        {/* Uploader Information */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-5">
                                Reported By
                            </h2>

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                                    <UserRound className="text-indigo-600" size={23} />
                                </div>

                                <div>
                                    <p className="font-semibold text-gray-900">
                                        {uploader?.name || "Uploader"}
                                    </p>

                                    <p className="text-sm text-gray-500">
                                        Item Reporter
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4 border-t border-gray-100 pt-5">

                                <div className="flex items-start gap-3">
                                    <Mail size={18} className="text-gray-400 mt-0.5" />

                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 mb-1">
                                            Email Address
                                        </p>

                                        <a
                                            href={`mailto:${uploader?.email || ""}`}
                                            className="text-sm font-medium text-indigo-600 break-all hover:underline"
                                        >
                                            {uploader?.email || "Not provided"}
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Phone size={18} className="text-gray-400 mt-0.5" />

                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">
                                            Phone Number
                                        </p>

                                        {uploader?.phone ? (
                                            <a
                                                href={`tel:${uploader.phone}`}
                                                className="text-sm font-medium text-indigo-600 hover:underline"
                                            >
                                                {uploader.phone}
                                            </a>
                                        ) : (
                                            <p className="text-sm text-gray-500">
                                                Not provided
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 bg-indigo-50 rounded-xl p-4">
                                <p className="text-xs text-indigo-700 leading-5">
                                    Please contact the reporter respectfully and provide sufficient proof of ownership when claiming an item.
                                </p>
                            </div>
                        </div>

                        {/* Recovered Action */}
                        {canManage && item.status !== "RECOVERED" && (
                            <div className="bg-white rounded-2xl border border-gray-200 p-6">
                                <h2 className="font-bold text-gray-900 mb-2">
                                    Manage Item
                                </h2>

                                <p className="text-sm text-gray-500 mb-5">
                                    Once the item has been returned to its rightful owner, update its status.
                                </p>

                                <button
                                    onClick={handleRecovered}
                                    disabled={recovering}
                                    className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3 rounded-xl font-semibold hover:bg-green-700 disabled:opacity-60 transition"
                                >
                                    {recovering ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <CheckCircle2 size={18} />
                                    )}

                                    {recovering
                                        ? "Updating..."
                                        : "Mark as Recovered"}
                                </button>
                            </div>
                        )}

                        {item.status === "RECOVERED" && (
                            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                                <div className="flex items-center gap-2 text-green-700 font-semibold mb-2">
                                    <CheckCircle2 size={20} />
                                    Item Recovered
                                </div>

                                <p className="text-sm text-green-700">
                                    This item has been marked as recovered.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

// Reusable item detail component
function Detail({ icon, label, value }: DetailProps) {
    return (
        <div className="flex items-start gap-3">
            <div className="text-indigo-600 mt-0.5">
                {icon}
            </div>

            <div>
                <p className="text-xs text-gray-500 mb-1">
                    {label}
                </p>

                <p className="text-sm font-semibold text-gray-900">
                    {value || "Not specified"}
                </p>
            </div>
        </div>
    );
}
