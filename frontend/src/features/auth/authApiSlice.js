import { authSlice } from "../../app/apiSlice";

export const authApiSlice = authSlice.injectEndpoints({
    endpoints: builder => ({
        login: builder.mutation({
            query: (credentials) => ({
                url: "/auth/user/login",
                method: "POST",
                body: { ...credentials }
            }),
        }),
        register: builder.mutation({
            query: (credentials) => ({
                url: "/auth/user/register",
                method: "POST",
                body: { ...credentials }
            })
        }),
    })
})

export const { useLoginMutation, useRegisterMutation } = authApiSlice