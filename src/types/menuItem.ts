
export interface MenuItem {
    _id: string
    category: {
        _id: string
        name_id: string
    }
    createdAt: string
    updatedAt: string
    name_en: string
    name_id: string
    description_en: string
    description_id: string
    imageUrl: string
    imagePublicId: string | null
    isAvailable: boolean
    isFeatured: boolean
    price: number
    rating: {
        average: number
        count: number
    }
    tags: string[]
    __v: number
}

export interface ResponseMenuItems {
    statusCode: number
    success: boolean
    message: string
    data: MenuItem[]
}

export interface ResponseMenuItem {
    statusCode: number
    success: boolean
    message: string
    data: MenuItem
}