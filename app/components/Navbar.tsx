
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

import { Auth } from "@/lib/auth";

// User type
interface User {
    _id?: string;
    name: string;
    email?: string;
    role: string;
}

interface NavLink {
    name: string;
    path: string;
}

const Navbar = () => {
    const pathname = usePathname();
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [mobileOpen, setMobileOpen] = useState<boolean>(false);

    // Get logged-in user
    useEffect(() => {
        const updateUser = () => {
            setUser(Auth.getUser() as User | null);
        };

        updateUser();

        window.addEventListener("authChanged", updateUser);

        return () => {
            window.removeEventListener("authChanged", updateUser);
        };
    }, []);

    // Close mobile menu when route changes
    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    // Generate user initials
    const initials = (name: string): string => {
        if (!name) return "U";

        return name
            .trim()
            .split(/\s+/)
            .map((word: string) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
    };

    // Active route styling
    const linkClass = (path: string): string => {
        const isActive = pathname === path;

        return `rounded px-2 py-2 sm:px-3 transition-colors ${
            isActive
                ? "text-amber-600"
                : "text-gray-600 hover:bg-white"
        }`;
    };

    // Logout
    const handleLogout = () => {
        setMobileOpen(false);
        Auth.logout();
        setUser(null);

        router.push("/");
        router.refresh();
    };

    // Admin navigation links
    const adminLinks: NavLink[] = [
        { name: "Dashboard", path: "/pages/admin" },
        { name: "Users", path: "/pages/admin/users" },
        { name: "Items", path: "/pages/admin/items" },
        { name: "Claims", path: "/pages/admin/claims" },
        { name: "Activity Logs", path: "/pages/admin/activity-logs" },
    ];

    // Normal user navigation links
    const userLinks: NavLink[] = [
        { name: "Browse", path: "/pages/browse" },
        ...(user
            ? [
                { name: "Report Lost", path: "/pages/lostpage" },
                { name: "Report Found", path: "/pages/foundpage" },
                { name: "Dashboard", path: "/pages/dashboardpage" },
            ]
            : []),
    ];

    const isAdmin = user?.role === "admin";

    return (
        <nav className="sticky top-0 z-40 w-full border-b border-nav bg-creame/95 backdrop-blur">

            <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">

                {/* LOGO */}
                <Link
                    href={isAdmin ? "/admin" : "/"}
                    className="flex min-w-0 items-center gap-2 sm:gap-4"
                >
                    <div className="shrink-0 font-fraunces text-xl font-semibold tracking-wide sm:text-2xl">
                        <span className="mr-1 inline-block h-[10px] w-[10px] rounded-full border border-[rgb(217,210,194)] bg-[rgb(246,243,236)]"></span>
                        FoundIt<span className="text-amber-600">.</span>
                    </div>

                    {isAdmin ? (
                        <span className="hidden border-l border-gray-300 pl-3 font-space-mono text-[10px] uppercase tracking-widest text-gray-500 sm:block">
                            Admin Panel
                        </span>
                    ) : (
                        <span className="hidden shrink-0 font-space-mono text-[10px] font-medium uppercase tracking-widest text-gray-500 sm:flex md:text-[11px] md:tracking-[0.2em]">
                            CAMPUS REGISTRY
                        </span>
                    )}
                </Link>

                {/* DESKTOP NAVIGATION */}
                <div className="hidden items-center gap-1 font-space-mono text-[11px] font-medium uppercase tracking-widest md:flex">

                    {isAdmin ? (
                        <>
                            {adminLinks.map((item) => (
                                <Link
                                    key={item.path}
                                    href={item.path}
                                    className={`rounded px-3 py-2 transition-colors ${
                                        pathname === item.path
                                            ? "bg-white text-amber-600"
                                            : "text-gray-600 hover:bg-white hover:text-gray-900"
                                    }`}
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </>
                    ) : (
                        <>
                            {userLinks.map((item) => (
                                <Link
                                    key={item.path}
                                    href={item.path}
                                    className={linkClass(item.path)}
                                >
                                    {item.name}
                                </Link>
                            ))}

                            {!user && (
                                <>
                                    <Link
                                        href="/pages/loginpage"
                                        className={linkClass("/pages/loginpage")}
                                    >
                                        Log In
                                    </Link>

                                    <Link
                                        href="/pages/register"
                                        className="rounded-sm bg-gray-800 px-3 py-2 text-white transition hover:bg-gray-700"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </>
                    )}

                    {/* Profile / Logout */}
                    {user && (
                        <button
                            type="button"
                            onClick={handleLogout}
                            title={`${user.name} — Log out`}
                            aria-label={`${user.name} — Log out`}
                            className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 font-space-mono text-[10px] font-semibold text-white transition hover:bg-gray-700"
                        >
                            {initials(user.name)}
                        </button>
                    )}
                </div>

                {/* MOBILE MENU BUTTON */}
                <button
                    type="button"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={mobileOpen}
                    className="flex h-10 w-10 items-center justify-center rounded-md text-gray-800 transition hover:bg-white md:hidden"
                >
                    {mobileOpen ? (
                        <X size={23} />
                    ) : (
                        <Menu size={23} />
                    )}
                </button>
            </div>

            {/* MOBILE NAVIGATION DROPDOWN */}
            {mobileOpen && (
                <div className="border-t border-nav bg-creame px-4 py-4 shadow-md md:hidden">

                    <div className="flex flex-col gap-1 font-space-mono text-[11px] font-medium uppercase tracking-widest">

                        {isAdmin ? (
                            <>
                                <div className="mb-2 border-b border-gray-200 pb-3 text-[10px] text-gray-500">
                                    ADMINISTRATION
                                </div>

                                {adminLinks.map((item) => (
                                    <Link
                                        key={item.path}
                                        href={item.path}
                                        className={`rounded-md px-4 py-3 transition-colors ${
                                            pathname === item.path
                                                ? "bg-white text-amber-600"
                                                : "text-gray-600 hover:bg-white"
                                        }`}
                                    >
                                        {item.name}
                                    </Link>
                                ))}
                            </>
                        ) : (
                            <>
                                {userLinks.map((item) => (
                                    <Link
                                        key={item.path}
                                        href={item.path}
                                        className={`rounded-md px-4 py-3 transition-colors ${
                                            pathname === item.path
                                                ? "bg-white text-amber-600"
                                                : "text-gray-600 hover:bg-white"
                                        }`}
                                    >
                                        {item.name}
                                    </Link>
                                ))}

                                {!user && (
                                    <>
                                        <Link
                                            href="/pages/loginpage"
                                            className="rounded-md px-4 py-3 text-gray-600 transition hover:bg-white"
                                        >
                                            Log In
                                        </Link>

                                        <Link
                                            href="/pages/register"
                                            className="mt-1 rounded-md bg-gray-800 px-4 py-3 text-center text-white transition hover:bg-gray-700"
                                        >
                                            Register
                                        </Link>
                                    </>
                                )}
                            </>
                        )}

                        {/* MOBILE USER PROFILE */}
                        {user && (
                            <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 text-white">
                                        {initials(user.name)}
                                    </div>

                                    <div className="normal-case tracking-normal">
                                        <p className="text-xs font-semibold text-gray-800">
                                            {user.name}
                                        </p>
                                        <p className="mt-1 text-[9px] text-gray-500">
                                            {isAdmin ? "Administrator" : "User"}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-md bg-gray-800 px-4 py-2 text-[10px] text-white transition hover:bg-gray-700"
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
