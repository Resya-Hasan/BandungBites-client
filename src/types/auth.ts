export type LoginPayload = {
    email: string;
    password: string;
}

export type RegisterPayload = {
    name: string;
    email: string;
    password: string;
}

export type User = {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar: string;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
}

export type AuthData = {
    user: User
    accessToken: string
}

export type AuthResponse = {
    statusCode: number;
    success: boolean;
    message: string;
    data: AuthData;
}

export type LogoutResponse = {
    statusCode: number;
    success: boolean;
    message: string;
}

export type GetMeResponse = {
    statusCode: number;
    success: boolean;
    message: string;
    data: User;
}