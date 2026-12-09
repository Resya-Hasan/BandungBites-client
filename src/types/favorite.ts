import type { MenuItem } from "./menuItem";

export type FavoriteData = {
    _id: string;
    user: string;
    menuItem: MenuItem;
    createdAt: string;
    updatedAt: string;
}

export type FavoriteResponse<T> = {
    statusCode: number;
    success: boolean;
    message: string;
    data: T;
}

export type favoriteListResponse = FavoriteResponse<FavoriteData[]>;
export type ToogleFavoriteResponse = FavoriteResponse<FavoriteData>;