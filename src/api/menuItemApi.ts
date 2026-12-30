import api from "./axiosInstance"
import type { ResponseMenuItem, ResponseMenuItems } from "../types/menuItem"

export const getAllMenuItems = async (search: string) => {
    const response = await api.get<ResponseMenuItems>("/menu", {
        params: {
            search
        }
    })
    return response.data
}

export const getmenuItembyId = async (id: string) => {
    const response = await api.get<ResponseMenuItem>(`/menu/${id}`)
    return response.data
}

export const createMenuItem = async (menuItemData: FormData) => {
    const response = await api.post<ResponseMenuItem>("/menu", menuItemData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })
    return response.data
}

export const updateMenuItem = async (id: string, menuItemData: FormData) => {
    const response = await api.patch<ResponseMenuItem>(`/menu/${id}`, menuItemData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })
    return response.data
}

export const deleteMenuItem = async (id: string) => {
    const response = await api.delete<ResponseMenuItem>(`/menu/${id}`)
    return response.data
}