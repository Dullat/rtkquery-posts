import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice"
import { api } from "../services/api"

const store = configureStore({
    reducer: {
        auth: authReducer,
        [api.reducerPath]: api.reducer
    },
    middleware: getDefaultMiddleware => {
        return getDefaultMiddleware().concat(api.middleware)
    },
    devTools: true
})

export default store