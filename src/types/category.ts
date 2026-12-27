
export interface Category {
    _id: string;
    slug: string;
    __v: number;
    createdAt: string;
    isActive: boolean;
    name_en: string;
    name_id: string;
    updatedAt: string;
}

export interface ResponseCategories {
    statusCode: number;
    success: boolean;
    message: string;
    data: Category[];
}

export interface ResponseCategory {
    statusCode: number;
    success: boolean;
    message: string;
    data: Category;
}

export interface CategoryData {
    name_en: string;
    name_id: string;
    slug: string;
    isActive: boolean;
}