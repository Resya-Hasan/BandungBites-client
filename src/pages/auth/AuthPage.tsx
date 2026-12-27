import { Link, useLocation } from "react-router";
import { MdArrowBack } from "react-icons/md";
import LoginImage from "../../assets/images/login.jpg";
import BgLogin from "../../assets/images/bg-login.jpg";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";

const PERKS = ["Fresh daily", "Fast ordering", "Save favorites"];

export const AuthPage = () => {
    const { pathname } = useLocation();
    const isRegister = pathname === "/register";

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6">
            <img src={BgLogin} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-cream/93" />
            <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-toska/20 blur-3xl motion-safe:animate-float" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-gold/25 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />

            <div className="relative w-full max-w-5xl motion-safe:animate-fade-up">
                <Link
                    to="/"
                    className="group mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-espresso"
                >
                    <MdArrowBack className="transition-transform duration-300 group-hover:-translate-x-1" />
                    Back to home
                </Link>

                <div className="relative h-160 overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-sand-dark/60">
                    {/* Panel gambar */}
                    <div
                        className={`absolute left-0 top-0 z-10 hidden h-full w-1/2 overflow-hidden transition-transform duration-700 ease-in-out sm:block ${isRegister ? "translate-x-full" : "translate-x-0"
                            }`}
                    >
                        <img
                            src={LoginImage}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-espresso/90 via-espresso/40 to-roast/20" />

                        <div className="absolute inset-x-0 bottom-0 space-y-4 p-8 text-white">
                            <p className="font-serif text-2xl font-bold">Bandung Bites</p>

                            {/* teks berganti dengan crossfade */}
                            <div className="relative h-16">
                                <p
                                    className={`absolute inset-0 text-white/85 transition-all duration-500 ${isRegister ? "translate-y-2 opacity-0" : "opacity-100"
                                        }`}
                                >
                                    Authentic Indonesian flavours, one tap away. Pick up where you left off.
                                </p>
                                <p
                                    className={`absolute inset-0 text-white/85 transition-all duration-500 ${isRegister ? "opacity-100" : "translate-y-2 opacity-0"
                                        }`}
                                >
                                    Join the table. Order faster, save your favorites, and never miss a dish.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {PERKS.map((p) => (
                                    <span
                                        key={p}
                                        className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur"
                                    >
                                        {p}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Login */}
                    <div
                        inert={isRegister}
                        className={`absolute left-0 top-0 h-full w-full transition-all duration-700 ease-in-out sm:left-1/2 sm:w-1/2 ${isRegister
                            ? "pointer-events-none opacity-0 md:-translate-x-full"
                            : "opacity-100"
                            }`}
                    >
                        <LoginForm />
                    </div>

                    {/* Register */}
                    <div
                        inert={!isRegister}
                        className={`absolute left-0 top-0 h-full w-full transition-all duration-700 ease-in-out sm:w-1/2 ${isRegister
                            ? "opacity-100"
                            : "pointer-events-none opacity-0 md:translate-x-full"
                            }`}
                    >
                        <RegisterForm />
                    </div>
                </div>
            </div>
        </div>
    );
};