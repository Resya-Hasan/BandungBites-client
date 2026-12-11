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