import api from "./axiosInstance"
import type { ResponseCategories, ResponseCategory, CategoryData } from "../types/category"

export const getCategories = async () => {
    const response = await api.get<ResponseCategories>("/category")
    return response.data
}

export const createCategory = async (categoryData: CategoryData) => {
    const response = await api.post<ResponseCategory>("/category", categoryData)
    return response.data
}

export const updateCategory = async (id: string, categoryData: CategoryData) => {
    const response = await api.patch<ResponseCategory>(`/category/${id}`, categoryData)
    return response.data
}

export const deleteCategory = async (id: string) => {
    const response = await api.delete<ResponseCategory>(`/category/${id}`)
    return response.data
}