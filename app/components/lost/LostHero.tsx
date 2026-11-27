const LostHero = () => {
    const type = "LOST";
    const isLost = true;
    const isFound = false;

    const accent = isLost ? "#D97757" : "#71866A";
    const accentLight = isLost ? "#FFF0E9" : "#EDF3E9";
    const accentDark = isLost ? "#A94E32" : "#4D6447";

    const title = isLost
        ? "Report a Lost Item"
        : "Report a Found Item";

    const description = isLost
        ? "Misplaced something important? Tell us about it, and let the community help bring it back to you."
        : "Found something that belongs to someone? Share a few details and help it find its way home.";

    return (
        <section className="mx-auto mb-9 grid max-w-5xl grid-cols-1 items-center gap-7 sm:mb-12 sm:grid-cols-[1fr_auto] sm:gap-10">
            <div>
                <div
                    className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-2"
                    style={{
                        backgroundColor: accentLight,
                        borderColor: `${accent}35`,
                        color: accentDark,
                    }}
                >
                    <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: accent }}
                    />
                    <span className="font-tag text-[10px] font-bold uppercase tracking-[0.2em]">
                        {isLost ? "Lost something?" : "Found something?"}
                    </span>
                </div>

                <h1 className="max-w-2xl font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#202B32] sm:text-5xl lg:text-6xl">
                    {title}
                    <span style={{ color: accent }}>.</span>
                </h1>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#747168] sm:text-base sm:leading-8">
                    {description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#77756B]">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4"
                        style={{ color: accent }}
                        aria-hidden="true"
                    >
                        <path
                            d="M12 3L19 6V11C19 15.5 16 19 12 21C8 19 5 15.5 5 11V6L12 3Z"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M9 12L11 14L15 10"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <span>Every detail helps reunite an item with its owner.</span>
                </div>
            </div>

            {/* Colorful illustration */}
            <div
                className="relative hidden h-48 w-48 items-center justify-center rounded-[2.5rem] border shadow-sm sm:flex lg:h-56 lg:w-56"
                style={{
                    backgroundColor: accentLight,
                    borderColor: `${accent}30`,
                }}
            >
                <div
                    className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm"
                    style={{ color: accent }}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        aria-hidden="true"
                    >
                        <path
                            d="M12 3V6M12 18V21M3 12H6M18 12H21M5.6 5.6L7.7 7.7M16.3 16.3L18.4 18.4M18.4 5.6L16.3 7.7M7.7 16.3L5.6 18.4"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>

                <div className="relative flex h-28 w-28 items-center justify-center rounded-[2rem] bg-white shadow-[0_12px_30px_rgba(38,50,56,0.08)]">
                    <svg
                        viewBox="0 0 100 100"
                        fill="none"
                        className="h-24 w-24"
                        aria-hidden="true"
                    >
                        <path
                            d="M34 34V26C34 17 41 11 50 11S66 17 66 26V34"
                            stroke="#263238"
                            strokeWidth="4"
                            strokeLinecap="round"
                        />
                        <rect
                            x="20"
                            y="31"
                            width="60"
                            height="55"
                            rx="13"
                            fill={isLost ? "#F5D7CA" : "#DCE8D6"}
                            stroke="#263238"
                            strokeWidth="3"
                        />
                        <path
                            d="M28 49H72"
                            stroke="#263238"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                        <rect
                            x="43"
                            y="56"
                            width="14"
                            height="12"
                            rx="3"
                            fill="#263238"
                        />
                    </svg>

                    <div
                        className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-md"
                        style={{ backgroundColor: accent }}
                    >
                        {isLost ? (
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="10.5"
                                    cy="10.5"
                                    r="6.5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                />
                                <path
                                    d="M15.5 15.5L21 21"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                        ) : (
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path
                                    d="M5 12.5L9.5 17L19 7"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}
                    </div>
                </div>

                <span
                    className="absolute bottom-5 left-5 h-3 w-3 rounded-full"
                    style={{ backgroundColor: accent }}
                />
                <span className="absolute left-8 top-8 h-2 w-2 rounded-full bg-[#E6B66D]" />
            </div>
        </section>
    );
}

export default LostHero;