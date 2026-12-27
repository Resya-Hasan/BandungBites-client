import axios from "axios";
import toast from "react-hot-toast";

export type FieldErrors = Record<string, string>;

export const handleAuthError = (err: unknown): FieldErrors => {
    if (axios.isAxiosError(err)) {
        const data = err.response?.data;

        if (Array.isArray(data?.errors) && data.errors.length > 0) {
            const errors: FieldErrors = {};
            data.errors.forEach((e: { field: string; message: string }) => {
                errors[e.field] = e.message;
            });
            return errors;
        }

        return {};
    }

    toast.error("An unexpected error occurred.");
    return {};
};