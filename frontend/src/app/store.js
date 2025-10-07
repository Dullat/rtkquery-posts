import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice"
import { apiSlice } from "./apiSlice"

const store = configureStore({
    reducer: {
        auth: authReducer,
        [apiSlice.reducerPath]: apiSlice.reducer
    },
    middleware: getDefaultMiddleware => {
        return getDefaultMiddleware().concat(authApiSlice.middleware)
    },
    devTools: true
})

export default store