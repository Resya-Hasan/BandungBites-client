import api from "./axiosInstance"
import type { ResponseOrders, ResponseOrder } from "../types/order"

export const createOrder = async (orderData: any) => {
    const response = await api.post("/order", orderData)
    return response.data
}

export const getOrdersMe = async () => {
    const response = await api.get<ResponseOrders>("/order/me")
    return response.data
}

export const getOrderById = async (orderId: string) => {
    const response = await api.get<ResponseOrder>(`/order/${orderId}`)
    return response.data
}

export const getOrders = async () => {
    const response = await api.get<ResponseOrders>("/order")
    return response.data
}

export const updateOrder = async (orderId: string, updatedData: any) => {
    const response = await api.patch(`/order/${orderId}/status`, updatedData)
    return response.data
}