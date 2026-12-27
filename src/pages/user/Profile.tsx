import { useEffect, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import { getMe } from "../../api/authApi";
import { Button } from "../../components/ui/button";
import { ProfileSkeleton } from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import { FaShield } from "react-icons/fa6";
import { MdDateRange } from "react-icons/md";
import { FaClock } from "react-icons/fa";
import { FaRegCheckCircle } from "react-icons/fa";
import { IoMail } from "react-icons/io5";

type UserProfile = {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
};

const delay = (i: number) => ({ animationDelay: `${i * 80}ms` });

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });

const timeAgo = (iso: string) => {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
    ];
    for (const [unit, seconds] of units) {
        if (Math.abs(diff) >= seconds) return rtf.format(Math.round(diff / seconds), unit);
    }
    return "just now";
};

const useCountUp = (target: number, duration = 900) => {
    const [value, setValue] = useState(0);
    useEffect(() => {
        let raf: number;
        const start = performance.now();
        const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            setValue(Math.round(target * (1 - Math.pow(1 - p, 3)))); // ease-out
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration]);
    return value;
};

const Profile = () => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [copied, setCopied] = useState(false);

    const daysAsMember = user
        ? Math.max(0, Math.floor((Date.now() - new Date(user.createdAt).getTime()) / 86400000))
        : 0;
    const animatedDays = useCountUp(daysAsMember);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getMe();
            setUser(response.data); // kalau getMe return axios response utuh: response.data.data
        } catch (err) {
            const message = axios.isAxiosError(err)
                ? err.response?.data?.message
                : null;
            setError(message ?? "Failed to load your profile. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const copyEmail = async () => {
        if (!user) return;
        try {
            await navigator.clipboard.writeText(user.email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            /* clipboard blocked, ignore */
        }
    };

    if (loading) return <ProfileSkeleton />;
    if (error || !user)
        return <ErrorState message={error ?? "Profile not found."} onRetry={fetchProfile} />;

    if (error || !user) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center motion-safe:animate-fade-up">
                <p className="text-lg text-muted">{error ?? "Profile not found."}</p>
                <Button
                    name="Try Again"
                    onClick={fetchProfile}
                    className="rounded-xl bg-roast px-5 py-2.5 font-semibold text-white transition hover:bg-espresso active:scale-95"
                />
            </div>
        );
    }

    const initials = user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const isAdmin = user.role === "admin";

    const infoCards = [
        { icon: <FaShield className="text-roast" />, label: "Role", value: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
        { icon: <MdDateRange className="text-roast" />, label: "Member since", value: formatDate(user.createdAt) },
        { icon: <FaClock className="text-roast" />, label: "Last updated", value: timeAgo(user.updatedAt) },
        { icon: <FaRegCheckCircle className="text-roast" />, label: "Account status", value: user.isActive ? "Active" : "Inactive" },
    ];

    return (
        <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
            {/* Hero */}
            <section className="overflow-hidden rounded-3xl bg-white shadow-lg motion-safe:animate-fade-up">
                <div className="relative h-32 overflow-hidden bg-linear-to-br from-roast to-espresso md:h-40">
                    <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-toska/40 blur-3xl motion-safe:animate-float" />
                    <div className="absolute -bottom-12 left-1/4 h-40 w-40 rounded-full bg-gold/30 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />
                </div>

                <div className="px-6 pb-8 md:px-8">
                    <div className="-mt-14 flex flex-col items-center gap-5 md:-mt-16 md:flex-row md:items-end">
                        {/* Avatar */}
                        <div className="group relative motion-safe:animate-pop-in" style={delay(2)}>
                            <div className="absolute -inset-1 rounded-full bg-linear-to-tr from-toska to-gold opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100" />
                            {user.avatar && !avatarFailed ? (
                                <img
                                    src={user.avatar}
                                    alt={user.name}
                                    onError={() => setAvatarFailed(true)}
                                    className="relative h-28 w-28 rounded-full border-4 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105 md:h-32 md:w-32"
                                />
                            ) : (
                                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-toska text-4xl font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-105 md:h-32 md:w-32">
                                    {initials}
                                </div>
                            )}
                        </div>

                        {/* Name + badges */}
                        <div
                            className="space-y-2 text-center motion-safe:animate-fade-up md:pb-2 md:text-left"
                            style={delay(3)}
                        >
                            <h1 className="text-3xl font-bold text-espresso md:text-4xl">{user.name}</h1>
                            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${isAdmin ? "bg-gold/25 text-roast" : "bg-toska-50 text-toska-dark"
                                        }`}
                                >
                                    {user.role}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-medium text-roast">
                                    <span className="relative flex h-2 w-2">
                                        {user.isActive && (
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-toska opacity-60" />
                                        )}
                                        <span
                                            className={`relative inline-flex h-2 w-2 rounded-full ${user.isActive ? "bg-toska" : "bg-muted"
                                                }`}
                                        />
                                    </span>
                                    {user.isActive ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Member days banner */}
            <section
                className="mt-6 flex items-center justify-between overflow-hidden rounded-2xl bg-toska px-6 py-5 text-white shadow-md motion-safe:animate-fade-up"
                style={delay(4)}
            >
                <div>
                    <p className="text-sm text-white/80">With Bandung Bites for</p>
                    <p className="text-4xl font-bold tabular-nums">
                        {animatedDays} <span className="text-lg font-medium">days</span>
                    </p>
                </div>
                <span className="text-5xl" aria-hidden>🍜</span>
            </section>

            {/* Email (copy) */}
            <button
                onClick={copyEmail}
                className="group mt-4 flex w-full items-center justify-between gap-4 rounded-2xl bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md active:scale-[0.99] motion-safe:animate-fade-up"
                style={delay(5)}
            >
                <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-xl">
                        <IoMail className="text-roast" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-sm text-muted">Email</p>
                        <p className="truncate font-semibold text-espresso">{user.email}</p>
                    </div>
                </div>
                <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-300 ${copied
                        ? "scale-110 bg-toska text-white"
                        : "bg-sand text-roast opacity-70 group-hover:opacity-100"
                        }`}
                >
                    {copied ? "Copied ✓" : "Copy"}
                </span>
            </button>

            {/* Info cards */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {infoCards.map((card, i) => (
                    <div
                        key={card.label}
                        className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md motion-safe:animate-fade-up"
                        style={delay(6 + i)}
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-xl">
                            {card.icon}
                        </span>
                        <div>
                            <p className="text-sm text-muted">{card.label}</p>
                            <p className="font-semibold text-espresso">{card.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick actions */}
            <div className="mt-6 flex gap-3 motion-safe:animate-fade-up" style={delay(10)}>
                <Link
                    to="/favorites"
                    className="flex-1 rounded-2xl border-2 border-roast px-4 py-3 text-center font-semibold text-roast transition hover:bg-roast/10 active:scale-[0.98]"
                >
                    My Favorites
                </Link>
                <Link
                    to="/orders"
                    className="flex-1 rounded-2xl bg-roast px-4 py-3 text-center font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.98]"
                >
                    My Orders
                </Link>
            </div>
        </div>
    );
};

export default Profile;