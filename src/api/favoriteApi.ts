import api from "./axiosInstance";
import type { MenuItem } from "../types/menuItem";

type FavoriteData = {
    _id: string;
    user: string;
    menuItem: MenuItem;
    createdAt: string;
    updatedAt: string;
}

type FavoriteResponse<T> = {
    statusCode: number;
    success: boolean;
    message: string;
    data: T;
}

type favoriteListResponse = FavoriteResponse<FavoriteData[]>;
type ToogleFavoriteResponse = FavoriteResponse<FavoriteData>;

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