import { api } from "../../services/api"

const postsApi = api.injectEndpoints({
    endpoints: builder => ({
        getAllPosts: builder.query({
            query: () => "/post",
            transformResponse: (res) => {
                return res.posts
            },
            providesTags: (result = [], error, arg) => {
                return result ? [
                    //...result.map(({ _id }) => ({ type: "Post", id: _id })),
                    { type: "Post", id: "LIST" }
                ] : [
                    { type: "Post", id: "LIST" }
                ]
            }
        }),
        getPostById: builder.query({
            query: (postId) => `/post/${postId}`,
            transformResponse: res => {
                return res.post
            },
            providesTags: (result, error, postId) => [{ type: "Post", id: postId }]
        }),
        patchReaction: builder.mutation({
            query: ({ postId, reaction, operationType, userId }) => ({
                url: "/post/reaction",
                method: "PATCH",
                body: { postId, reaction, operationType, userId }
            }),
            async onQueryStarted({ postId, userId, reaction, operationType }, { dispatch, queryFulfilled }) {
                const patchResult = dispatch(
                    postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
                        const post = draft.find(p => p._id === postId)
                        if (post) {
                            const currentReactions = post.reactions[reaction]
                            if (!currentReactions.includes(userId) && operationType === "add-reaction") {
                                currentReactions.push(userId)
                            } else if (currentReactions.includes(userId) && operationType === "remove-reaction") {
                                const index = currentReactions.indexOf(userId)
                                if (index !== -1) {
                                    currentReactions.splice(index, 1)
                                }
                            }
                        }
                    })
                )

                try {
                    await queryFulfilled
                } catch {
                    patchResult.undo()
                }
            },
            invalidatesTags: (result, error, { postId }) => [{ type: "Post", id: postId }] 
        }),
        createPost: builder.mutation({
            query: (post) => ({
                url: "/post",
                method: "POST",
                body: { ...post }
            }),
            invalidatesTags: [{ type: "Post", id: "LIST" }]
        }),
        updatePost: builder.mutation({
            query: (post) => ({
                url: "/post",
                method: "PATCH",
                body: { ...post }
            }),
            invalidatesTags: (result, error, post) => [{ type: "Post", id: post.postId }, { type: "Post", id: "LIST" }]
        }),
        deletePost: builder.mutation({
            query: (postId) => {
                return {
                    url: "/post",
                    method: "DELETE",
                    body: { postId }
                }
            },
            invalidatesTags: (result, error, postId) => {
                return [
                    { type: "Post", id: postId },
                    { type: "Post", id: "LIST" }
                ]
            }
        })
    })
})

export const {
    useGetAllPostsQuery,
    useGetPostByIdQuery,
    usePatchReactionMutation,
    useCreatePostMutation,
    useUpdatePostMutation,
    useDeletePostMutation
} = postsApi