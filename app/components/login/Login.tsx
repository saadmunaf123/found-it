
"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Api } from "@/lib/api";
import { Auth } from "@/lib/auth";

interface LoginMessage {
    text: string;
    type: "" | "success" | "error";
}

const Login = () => {
    const router = useRouter();

    const [loading, setLoading] = useState<boolean>(false);

    const [message, setMessage] = useState<LoginMessage>({
        text: "",
        type: "",
    });

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setMessage({
            text: "",
            type: "",
        });

        const form = e.currentTarget;
        const formData = new FormData(form);

        const data = {
            email: String(formData.get("email") || "").trim(),
            password: String(formData.get("password") || ""),
        };

        try {
            setLoading(true);

            // Call backend login API
            const { token, user } = await Api.login(data);

            // Save authentication session
            Auth.setSession(token, user);

            // Welcome message
            setMessage({
                text: `Welcome back, ${user.name.split(" ")[0]}!`,
                type: "success",
            });

            form.reset();

            // Redirect based on role
            if (user.role === "admin") {
                router.push("/pages/admin");
            } else {
                router.push("/pages/dashboardpage");
            }

        } catch (error: unknown) {
            setMessage({
                text: error instanceof Error
                    ? error.message
                    : "Something went wrong",
                type: "error",
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F3EB] px-4 py-10 sm:px-6">

            <div className="w-full max-w-md rounded-2xl border border-[#EAE3D8] bg-[#FFFEFC] p-6 shadow-[0_20px_60px_rgba(56,46,30,0.07)] sm:p-9">

                {/* Heading */}
                <p className="mb-2 font-space-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600">
                    Welcome back
                </p>

                <h1 className="mb-2 font-fraunces text-3xl font-semibold text-[#263238] sm:text-4xl">
                    Log in
                </h1>

                <p className="mb-7 text-sm leading-6 text-gray-500">
                    Welcome back to FoundIt. Log in to continue
                    your campus registry experience.
                </p>

                {/* Success / Error Message */}
                {message.text && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className={`mb-5 rounded-lg px-4 py-3 text-sm ${
                            message.type === "success"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                    >
                        {message.text}
                    </div>
                )}

                {/* Login Form */}
                <form
                    onSubmit={handleLogin}
                    className="space-y-5"
                >

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block font-space-mono text-[10px] font-bold uppercase tracking-widest text-[#68685F]"
                        >
                            Email
                        </label>

                        <input
                            required
                            type="email"
                            name="email"
                            id="email"
                            autoComplete="email"
                            placeholder="john@example.com"
                            className="w-full rounded-lg border border-[#E5DED2] bg-[#FFFEFC] px-4 py-3 text-sm text-[#263238] outline-none transition focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block font-space-mono text-[10px] font-bold uppercase tracking-widest text-[#68685F]"
                        >
                            Password
                        </label>

                        <input
                            required
                            type="password"
                            name="password"
                            id="password"
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            className="w-full rounded-lg border border-[#E5DED2] bg-[#FFFEFC] px-4 py-3 text-sm text-[#263238] outline-none transition focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-[#263238] px-4 py-3.5 font-space-mono text-xs font-bold uppercase tracking-[0.17em] text-white transition hover:bg-[#35464D] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Log In"}
                    </button>

                </form>

                {/* Register Link */}
                <p className="mt-7 border-t border-[#EAE3D8] pt-5 text-center font-space-mono text-[10px] font-medium uppercase tracking-widest text-gray-500">
                    No account?{" "}
                    <Link
                        href="/pages/register"
                        className="font-bold text-amber-600 hover:underline"
                    >
                        Register here
                    </Link>
                </p>

            </div>

        </main>
    );
};

export default Login;
