import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { MdLogout, MdPersonOutline, MdReceiptLong } from "react-icons/md";

type Props = {
    avatar?: string;
    name?: string;
    email?: string;
    onLogout: () => void;
};

const ITEM =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200 active:scale-[0.98]";

export default function UserDropdown({ avatar, name, email, onLogout }: Props) {
    const [open, setOpen] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    const initial = (name?.trim()[0] ?? "U").toUpperCase();
    const stagger = (i: number) => ({ transitionDelay: open ? `${60 + i * 45}ms` : "0ms" });
    const itemAnim = `transition-all duration-300 ${open ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0"}`;

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Account menu"
                className={`block rounded-full ring-2 ring-offset-2 ring-offset-sand transition duration-300 hover:scale-105 active:scale-95 focus:outline-none ${open ? "ring-toska" : "ring-transparent hover:ring-toska/50"
                    }`}
            >
                {avatar && !avatarFailed ? (
                    <img
                        src={avatar}
                        alt="User avatar"
                        onError={() => setAvatarFailed(true)}
                        className="h-9 w-9 rounded-full object-cover"
                    />
                ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-toska text-sm font-bold text-white">
                        {initial}
                    </span>
                )}
            </button>

            <div
                role="menu"
                className={`absolute right-0 z-50 mt-3 w-64 origin-top-right rounded-2xl bg-white p-2 shadow-xl ring-1 ring-sand-dark/60 transition-all duration-200 ease-out ${open
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                    }`}
            >
                {/* pointer kecil */}
                <span
                    aria-hidden
                    className="absolute -top-1.5 right-3 h-3 w-3 rotate-45 bg-white ring-1 ring-sand-dark/60 [clip-path:polygon(0_0,100%_0,0_100%)]"
                />

                {(name || email) && (
                    <div className="mb-1 flex items-center gap-3 rounded-xl bg-cream px-3 py-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-toska font-bold text-white">
                            {initial}
                        </span>
                        <div className="min-w-0">
                            {name && <p className="truncate font-semibold text-espresso">{name}</p>}
                            {email && <p className="truncate text-xs text-muted">{email}</p>}
                        </div>
                    </div>
                )}

                <div style={stagger(0)} className={itemAnim}>
                    <Link
                        to="/profile"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className={`${ITEM} text-espresso hover:bg-sand`}
                    >
                        <MdPersonOutline className="text-xl text-muted" /> My profile
                    </Link>
                </div>

                <div style={stagger(1)} className={itemAnim}>
                    <Link
                        to="/orders"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className={`${ITEM} text-espresso hover:bg-sand`}
                    >
                        <MdReceiptLong className="text-xl text-muted" /> My orders
                    </Link>
                </div>

                <hr className="my-1 border-sand-dark" />

                <div style={stagger(2)} className={itemAnim}>
                    <button
                        role="menuitem"
                        onClick={() => {
                            setOpen(false);
                            onLogout();
                        }}
                        className={`${ITEM} text-red-600 hover:bg-red-50`}
                    >
                        <MdLogout className="text-xl" /> Log out
                    </button>
                </div>
            </div>
        </div>
    );
}