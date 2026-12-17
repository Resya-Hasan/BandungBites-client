import api from "./axiosInstance"
import type { ResponseCart, ResponseApiWithoutData } from "../types/cart"

export const getCartByUserId = async () => {
    const response = await api.get<ResponseCart>(`/cart`)
    return response.data
}

export const addItemToCart = async (menuItemId: string, quantity: number) => {
    const response = await api.post<ResponseApiWithoutData>(`/cart`, {
        items: [
            { menuItemId, quantity }
        ]
    })
    return response.data
}

export const removeItemFromCart = async (menuItemId: string) => {
    const response = await api.delete<ResponseApiWithoutData>(`/cart/${menuItemId}`)
    return response.data
}

export const updateCartItemQuantity = async (menuItemId: string, quantity: number) => {
    const response = await api.put<ResponseApiWithoutData>(`/cart/${menuItemId}`, { quantity })
    return response.data
}