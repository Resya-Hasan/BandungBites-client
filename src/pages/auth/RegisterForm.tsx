import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { MdMailOutline, MdLockOutline, MdPersonOutline } from "react-icons/md";
import { register } from "../../api/authApi";
import { setCredentials } from "../../features/auth/authSlice";
import LoadingButton from "../../components/ui/LoadingButton";
import { AuthField } from "./AuthField";
import { handleAuthError, type FieldErrors } from "./authErrors";

const delay = (i: number) => ({ animationDelay: `${i * 70}ms` });

const STRENGTH = [
    { label: "Too short", bar: "bg-red-400", text: "text-red-500" },
    { label: "Weak", bar: "bg-red-400", text: "text-red-500" },
    { label: "Fair", bar: "bg-gold", text: "text-roast" },
    { label: "Good", bar: "bg-toska", text: "text-toska-dark" },
    { label: "Strong", bar: "bg-toska-dark", text: "text-toska-dark" },
];

const getStrength = (pw: string) => {
    if (pw.length < 6) return 0;
    let score = 1; // minimal 6 karakter
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 4);
};

export const RegisterForm = () => {
    const [formData, setFormData] = useState({ name: "", email: "", password: "" });
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [loading, setLoading] = useState(false);
    const [shake, setShake] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const strength = useMemo(() => getStrength(formData.password), [formData.password]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        try {
            setLoading(true);
            setFieldErrors({});
            const result = await register(formData);

            dispatch(
                setCredentials({
                    user: result.data.user,
                    accessToken: result.data.accessToken,
                })
            );

            toast.success(result.message);
            navigate("/");
        } catch (err) {
            setFieldErrors(handleAuthError(err));
            setShake(true);
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleRegister}
            noValidate
            onAnimationEnd={(e) => e.target === e.currentTarget && setShake(false)}
            className={`flex h-full flex-col justify-center gap-5 overflow-y-auto bg-white px-8 py-8 md:px-12 ${shake ? "motion-safe:animate-shake" : ""
                }`}
        >
            <div className="space-y-1 motion-safe:animate-fade-up">
                <h1 className="font-serif text-4xl font-bold text-espresso">Join us</h1>
                <p className="text-muted">Create an account and start ordering.</p>
            </div>

            <div className="space-y-4">
                <div className="motion-safe:animate-fade-up" style={delay(1)}>
                    <AuthField
                        label="Name"
                        name="name"
                        type="text"
                        icon={<MdPersonOutline />}
                        placeholder="Your name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        error={fieldErrors.name}
                    />
                </div>

                <div className="motion-safe:animate-fade-up" style={delay(2)}>
                    <AuthField
                        label="Email"
                        name="email"
                        type="email"
                        icon={<MdMailOutline />}
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        error={fieldErrors.email}
                    />
                </div>

                <div className="space-y-2 motion-safe:animate-fade-up" style={delay(3)}>
                    <AuthField
                        label="Password"
                        name="password"
                        type="password"
                        icon={<MdLockOutline />}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={handleChange}
                        error={fieldErrors.password}
                    />

                    {formData.password && (
                        <div className="space-y-1.5" aria-live="polite">
                            <div className="flex gap-1.5">
                                {[1, 2, 3, 4].map((n) => (
                                    <div
                                        key={n}
                                        className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${n <= strength ? STRENGTH[strength].bar : "bg-sand"
                                            }`}
                                    />
                                ))}
                            </div>
                            <p className={`text-xs font-medium ${STRENGTH[strength].text}`}>
                                {STRENGTH[strength].label}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="motion-safe:animate-fade-up" style={delay(4)}>
                <LoadingButton type="submit" loading={loading} loadingText="Creating account…" className="w-full">
                    Create account
                </LoadingButton>
            </div>

            <p className="text-center text-sm text-muted motion-safe:animate-fade-up" style={delay(5)}>
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-roast transition hover:text-toska">
                    Login
                </Link>
            </p>
        </form>
    );
};