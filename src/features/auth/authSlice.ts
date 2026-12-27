import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { refreshToken, getMe } from "../../api/authApi";
// import type { RootState } from "../../store/store"

type User = {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar: string;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
}

type AuthState = {
    user: User | null;
    accessToken: string | null;
    status: "idle" | "loading" | "authenticated" | "unauthenticated";
}

const initialState: AuthState = {
    user: null,
    accessToken: null,
    status: "idle",
}

export const refreshSession = createAsyncThunk(
    "auth/refreshSession",
    async (_, thunkAPI) => {
        try {
            const tokenResponse = await refreshToken();

            const accessToken = tokenResponse.data.accessToken;

            thunkAPI.dispatch(setAccessToken(accessToken));

            const userResponse = await getMe();

            return {
                accessToken,
                user: userResponse.data
            };

        } catch (error) {
            return thunkAPI.rejectWithValue(error);
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{
                user: User;
                accessToken: string
            }>
        ) => {
            state.user = action.payload.user;
            state.accessToken = action.payload.accessToken;
            state.status = "authenticated";
        },

        logout: (state) => {
            state.user = null;
            state.accessToken = null;
            state.status = "unauthenticated";
        },
        setAccessToken: (state, action: PayloadAction<string>) => {
            state.accessToken = action.payload;
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(refreshSession.pending, (state) => {
                state.status = "loading";
            })

            .addCase(refreshSession.fulfilled, (state, action) => {
                state.accessToken = action.payload.accessToken;
                state.user = action.payload.user;
                state.status = "authenticated";
            })

            .addCase(refreshSession.rejected, (state) => {
                state.user = null;
                state.accessToken = null;
                state.status = "unauthenticated";
            })
    }
});

export const { setCredentials, logout, setAccessToken } = authSlice.actions;
export default authSlice.reducer;