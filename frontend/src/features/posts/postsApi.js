import { api } from "../../services/api"

const postsApi = api.injectEndpoints({
    endpoints: builder => ({
        getAllPosts: builder.query({
            query: () => "/post",
            transformResponse: (res) => {
                console.log(res)
                return res.posts
            },
            providedTags: (result = [], error, arg) => {
                return result ? [...result.map(({ _id }) => ({ type: "Post", id: _id })),
                { type: "Post", id: "LIST" }
                ] : [
                    { type: "Post", id: "LIST" }
                ]
            }
        }),
        getPostById: builder.query({
            query: (postId) => `/post/${postId}`,
            transformResponse: res => {
                console.log(res)
                return res.post
            },
            providesTags: (result, error, postId) => [{ type: "Post", id: postId }]
        })
    })
})

export const {
    useGetAllPostsQuery,
    useGetPostByIdQuery
} = postsApi