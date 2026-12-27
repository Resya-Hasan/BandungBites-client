import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { MdMailOutline, MdLockOutline } from "react-icons/md";
import { FcGoogle } from "react-icons/fc";
import { login } from "../../api/authApi";
import type { AppDispatch } from "../../store/store";
import { setCredentials } from "../../features/auth/authSlice";
import LoadingButton from "../../components/ui/LoadingButton";
import { AuthField } from "./AuthField";
import { handleAuthError, type FieldErrors } from "./authErrors";
import axios from "axios";
import { MdErrorOutline } from "react-icons/md";

const delay = (i: number) => ({ animationDelay: `${i * 70}ms` });

export const LoginForm = () => {
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [loading, setLoading] = useState(false);
    const [shake, setShake] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // hapus error field itu begitu user mulai mengetik
        if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        try {
            setLoading(true);
            setFieldErrors({});
            const result = await login(formData);

            dispatch(
                setCredentials({
                    user: result.data.user,
                    accessToken: result.data.accessToken,
                })
            );

            toast.success(result.message);
            navigate("/");
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message : null;
            const fields = handleAuthError(err); // tetap untuk field error
            setFieldErrors(fields);
            if (Object.keys(fields).length === 0) setFormError(message ?? "Login failed.");
            setShake(true);
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleLogin}
            noValidate
            onAnimationEnd={(e) => e.target === e.currentTarget && setShake(false)}
            className={`flex h-full flex-col justify-center gap-5 overflow-y-auto bg-white px-8 py-8 md:px-12 ${shake ? "motion-safe:animate-shake" : ""
                }`}
        >
            <div className="space-y-1 motion-safe:animate-fade-up">
                <h1 className="font-serif text-4xl font-bold text-espresso">Welcome back</h1>
                <p className="text-muted">Good food is just a few clicks away. Sign in to continue.</p>
            </div>

            <div className="space-y-4">
                <div className="motion-safe:animate-fade-up" style={delay(1)}>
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

                <div className="space-y-2 motion-safe:animate-fade-up" style={delay(2)}>
                    <AuthField
                        label="Password"
                        name="password"
                        type="password"
                        icon={<MdLockOutline />}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        value={formData.password}
                        onChange={handleChange}
                        error={fieldErrors.password}
                    />
                    <p className="text-right text-sm text-muted">
                        <Link
                            to="/forgot-password"
                            className="font-semibold text-roast transition hover:text-toska"
                        >
                            Forgot password?
                        </Link>
                    </p>
                </div>
            </div>

            {formError && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 motion-safe:animate-fade-up"
                >
                    <MdErrorOutline className="mt-0.5 shrink-0 text-lg" />
                    {formError}
                </div>
            )}

            <div className="space-y-4 motion-safe:animate-fade-up" style={delay(3)}>
                <LoadingButton type="submit" loading={loading} loadingText="Signing in…" className="w-full">
                    Login
                </LoadingButton>

                <div className="flex items-center gap-3 text-sm text-muted">
                    <div className="h-px flex-1 bg-sand-dark" />
                    or
                    <div className="h-px flex-1 bg-sand-dark" />
                </div>

                <LoadingButton type="button" variant="outline" className="w-full" disabled={loading}>
                    <FcGoogle className="text-xl" /> Continue with Google
                </LoadingButton>
            </div>

            <p className="text-center text-sm text-muted motion-safe:animate-fade-up" style={delay(4)}>
                Don't have an account?{" "}
                <Link to="/register" className="font-semibold text-roast transition hover:text-toska">
                    Register
                </Link>
            </p>
        </form>
    );
};