export interface MenuItemCart {
    _id: string;
    name_en: string;
    imageUrl: string;
    name_id: string;
    price: number;
}

export interface CartItem {
    menuItemId: MenuItemCart;
    quantity: number;
    _id: string;
}

export interface Cart {
    _id: string;
    userId: string;
    items: CartItem[];
    createdAt: string;
    updatedAt: string;
}

export interface ResponseCart {
    statusCode: number;
    success: boolean;
    message: string;
    data: Cart;
}

export interface ResponseApiWithoutData {
    statusCode: number;
    success: boolean;
    message: string;
}

