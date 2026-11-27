
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Api } from "@/lib/api";
import { Auth } from "@/lib/auth";

interface RegisterMessage {
    text: string;
    type: "" | "success" | "error";
}

interface RegisterData {
    name: string;
    email: string;
    phone: string;
    password: string;
}

interface RegisteredUser {
    role?: string;
}

interface RegisterResponse {
    token: string;
    user: RegisteredUser;
}

const Register = () => {
    const router = useRouter();

    const [loading, setLoading] = useState<boolean>(false);

    const [message, setMessage] = useState<RegisterMessage>({
        text: "",
        type: "",
    });

    /** @param {import("react").FormEvent<HTMLFormElement>} e */
    const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setMessage({
            text: "",
            type: "",
        });

        const form = e.currentTarget;
        const formData = new FormData(form);

        const data: RegisterData = {
            name: String(formData.get("name") || "").trim(),
            email: String(formData.get("email") || "").trim(),
            phone: String(formData.get("phone") || "").trim(),
            password: String(formData.get("password") || ""),
        };

        try {
            setLoading(true);

            // Connect to backend
            const { token, user } = (await Api.register(data)) as RegisterResponse;

            // Save authentication session
            Auth.setSession(token, user);

            setMessage({
                text: "Account created successfully!",
                type: "success",
            });

            form.reset();

            // Navigate based on user role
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
        <div className="mx-auto flex min-h-20 w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-6 md:px-10 md:py-10">

            <form
                onSubmit={handleRegister}
                className="flex w-full max-w-5xl flex-col items-stretch gap-0 rounded-xl borders border border-nav bg-box shadow-sm md:flex-row p-0 transition delay-50 duration-250 hover:-translate-y-1 hover:shadow-lg"
            >

                {/* Form Section */}
                <div className="flex w-full flex-col px-5 py-8 sm:px-8 md:w-[65%] md:flex-none md:px-12 md:py-10">

                    <div className="font-sans-mono text-[10px] font-medium uppercase tracking-widest text-amber-600 sm:text-[11px] md:tracking-[0.2em]">
                        Join the Registry
                    </div>

                    <div className="mt-2 mb-4 flex w-full flex-col text-start font-fraunces text-3xl font-semibold leading-[1.1] sm:text-4xl md:text-5xl">
                        Create an account
                    </div>

                    {/* Success / Error Message */}
                    {message.text && (
                        <div
                            role="alert"
                            aria-live="polite"
                            className={`mb-4 rounded-md px-4 py-3 text-sm ${message.type === "success"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                        >
                            {message.text}
                        </div>
                    )}

                    <div className="flex flex-col gap-4">

                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-start font-space-mono text-[10px] font-medium uppercase tracking-widest sm:text-[11px] md:tracking-[0.2em]"
                            >
                                Full Name
                            </label>

                            <input
                                required
                                type="text"
                                name="name"
                                id="name"
                                autoComplete="name"
                                placeholder="John Doe"
                                className="w-full font-space-mono tracking-widest md:tracking-[0.15em] rounded-none border-2 border-t-0 border-r-0 border-l-0 border-nav bg-none px-3 py-2 text-gray-500 placeholder:text-gray-400 focus:outline-0 focus:ring-0 focus:border-amber-600 hover:border-amber-600"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-start font-space-mono text-[10px] font-medium uppercase tracking-widest sm:text-[11px] md:tracking-[0.2em]"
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
                                className="w-full font-space-mono tracking-widest md:tracking-[0.15em] rounded-none border-2 border-t-0 border-r-0 border-l-0 border-nav bg-none px-3 py-2 text-gray-500 placeholder:text-gray-400 focus:outline-0 focus:ring-0 focus:border-amber-600 hover:border-amber-600"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label
                                htmlFor="phone"
                                className="block text-start font-space-mono text-[10px] font-medium uppercase tracking-widest sm:text-[11px] md:tracking-[0.2em]"
                            >
                                Phone
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                id="phone"
                                autoComplete="tel"
                                placeholder="+91 91956 34748"
                                className="w-full font-space-mono tracking-widest md:tracking-[0.15em] rounded-none border-2 border-t-0 border-r-0 border-l-0 border-nav bg-none px-3 py-2 text-gray-500 placeholder:text-gray-400 focus:outline-0 focus:ring-0 focus:border-amber-600 hover:border-amber-600"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-start font-space-mono text-[10px] font-medium uppercase tracking-widest sm:text-[11px] md:tracking-[0.2em]"
                            >
                                Password
                            </label>

                            <input
                                required
                                type="password"
                                name="password"
                                id="password"
                                minLength={6}
                                autoComplete="new-password"
                                placeholder="Minimum 6 characters"
                                className="w-full font-space-mono tracking-widest md:tracking-[0.15em] rounded-none border-2 border-t-0 border-r-0 border-l-0 border-nav bg-none px-3 py-2 text-gray-500 placeholder:text-gray-400 focus:outline-0 focus:ring-0 focus:border-amber-600 hover:border-amber-600"
                            />
                        </div>

                        {/* Submit Button */}
                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full min-borders rounded bg-gray-900 px-3 py-2 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-600 uppercase tracking-widest sm:px-4 sm:py-3 sm:text-[11px] md:tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Creating Account..."
                                    : "Create Account"}
                            </button>
                        </div>

                        {/* Login Link */}
                        <div>
                            <p className="text-start font-space-mono text-[10px] font-medium uppercase tracking-widest text-gray-500 sm:text-[11px] md:tracking-[0.2em]">
                                Already have an account?{" "}
                                <Link
                                    href="/pages/loginpage"
                                    className="text-amber-600 hover:underline"
                                >
                                    Log in
                                </Link>
                            </p>
                        </div>

                    </div>
                </div>

                {/* Image Section */}
                <div className="borders relative m-0 flex min-h-[300px] w-full overflow-hidden rounded-b-xl p-0 md:min-h-0 md:w-[35.1%] md:flex-none md:rounded-bl-none md:rounded-r-xl">

                    <Image
                        src="/man-sitting-desk-front-computer_1072138-173340.jpg"
                        alt="Registration illustration"
                        fill
                        priority
                        sizes="(max-width: 767px) 100vw, 35.1vw"
                        className="object-cover"
                    />

                </div>

            </form>
        </div>
    );
};

export default Register;
