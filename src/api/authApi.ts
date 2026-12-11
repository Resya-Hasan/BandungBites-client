import api, { requestRefreshToken } from "./axiosInstance";
import type { LoginPayload, RegisterPayload, AuthResponse, LogoutResponse, GetMeResponse } from "../types/auth";

export const login = async (payload: LoginPayload) => {
    const response = await api.post<AuthResponse>(
        "/auth/login",
        payload
    )

    return response.data;
}

export const register = async (payload: RegisterPayload) => {
    const response = await api.post<AuthResponse>(
        "/auth/register",
        payload
    )

    return response.data
}

export const refreshToken = async () => {
    return await requestRefreshToken();
}

export const logout = async () => {
    const response = await api.post<LogoutResponse>("/auth/logout")

    return response.data
}

export const getMe = async (accessToken: string | null) => {
    const response = await api.get<GetMeResponse>("/auth/me", {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    })

    return response.data
}