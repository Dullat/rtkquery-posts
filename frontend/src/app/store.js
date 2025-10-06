import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice"
import { authSlice as authApiSlice } from "./apiSlice"

const store = configureStore({
    reducer: {
        auth: authReducer,
        [authApiSlice.reducerPath]: authApiSlice.reducer
    },
    middleware: getDefaultMiddleware => {
        return getDefaultMiddleware().concat(authApiSlice.middleware)
    },
    devTools: true
})

export default store