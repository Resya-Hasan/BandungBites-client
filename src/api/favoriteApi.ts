import api from "./axiosInstance";
import type { favoriteListResponse, ToogleFavoriteResponse } from "../types/favorite";

export const getFavorites = async () => {
    const response = await api.get<favoriteListResponse>("/favorite");
    return response.data;
}

export const addFavorite = async (menuItemId: string) => {
    const response = await api.post<ToogleFavoriteResponse>(
        "/favorite",
        { menuItemId }
    )
    return response.data;
}