import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import { setCredentials, logOut } from "../features/auth/authSlice"

const baseQuery = fetchBaseQuery({
    baseUrl: "http://localhost:3500/api",
    credentials: "include",
    prepareHeaders: (headers, { getState }) => {
        const token = getState().auth.accessToken

        if (token) {
            headers.set("authorization", `Bearer ${token}`)
        }

        return headers
    },
    // tagTypes: ['Post']
})

const baseQueryWithReauth = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions)

    if (result?.error?.status === 401) {
        console.log("checking again")
        const refreshResult = await baseQuery({ url: "auth/user/token" }, api, extraOptions)

        if (refreshResult?.data) {
            const newToken = refreshResult.data.accessToken
            const user = refreshResult.data.user
            api.dispatch(setCredentials({ user: user, accessToken: newToken }))

            result = baseQuery(args, api, extraOptions)
        } else {
            api.dispatch(logOut())
        }
    }

    return result
}

export const api = createApi({
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Post'],
    endpoints: (builder) => ({})
})