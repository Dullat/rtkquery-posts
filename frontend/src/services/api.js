import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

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
    tagTypes: ['Post']
})

const baseQueryWithReauth = async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions)

    if (result?.error?.status === "401") {
        const refreshResult = await baseQuery('/auth/refresh', api, extraOptions)

        console.log(refreshResult)

        if (refreshResult?.data) {
            const newToken = refreshResult.data.accessToken
            const user = refreshResult.data.user
            api.dispatch(setCredentials({ user: user, accessToken: newToken }))

            result = baseQuery(args, api, extraOptions)
        } else {
            console.log("logging out")
            api.dispatch(logOut())
        }
    }

    return result
}

export const api = createApi({
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({})
})