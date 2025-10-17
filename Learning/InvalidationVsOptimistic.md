# RTK Query: Cache Updates vs Tag Invalidation

## 🎯 The Golden Rule

**For the SAME query: Choose ONE approach**
- ✅ Either update cache manually (optimistic)
- ✅ OR invalidate tags (simple refetch)
- ❌ NEVER both for the same query

**For DIFFERENT queries: You can mix**
- ✅ Update query A manually
- ✅ Invalidate query B
- ✅ This is the recommended pattern!

---

## 🧠 Mental Model

### Tag System is Independent from Manual Updates

```javascript
// These two systems DON'T talk to each other:

// System 1: Manual cache updates
dispatch(postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
  // RTK Query doesn't "remember" you did this
}))

// System 2: Tag invalidation
invalidatesTags: [{ type: "Post", id: "LIST" }]
// RTK Query doesn't check if cache was manually updated
// It just sees: "Tag invalidated → Query provides it → REFETCH"
```

### How Invalidation Works

```
1. Tag gets invalidated
   ↓
2. RTK Query asks: "Which queries provide this tag?"
   ↓
3. For each query that provides the tag:
   - Is there an active subscription? 
   - YES → REFETCH (doesn't care if you updated cache manually)
   - NO → Mark as dirty (will refetch when subscribed)
```

---

## 📋 Tag Structure Patterns

### Pattern 1: List Provides Everything (Your Original Issue)

```javascript
getAllPosts: builder.query({
  providesTags: (result = []) => [
    ...result.map(({ _id }) => ({ type: "Post", id: _id })),  // Individual IDs
    { type: "Post", id: "LIST" }                               // List tag
  ]
})

getPostById: builder.query({
  providesTags: (result, error, postId) => [
    { type: "Post", id: postId }
  ]
})
```

**Problem:** Invalidating ANY post ID refetches the entire list!

```javascript
// This will refetch getAllPosts:
invalidatesTags: [{ type: "Post", id: "specific-post-id" }]
// Because getAllPosts provides that tag!
```

---

### Pattern 2: Separation of Concerns (Recommended ⭐)

```javascript
getAllPosts: builder.query({
  providesTags: [{ type: "Post", id: "LIST" }]  // ONLY list tag
})

getPostById: builder.query({
  providesTags: (result, error, postId) => [
    { type: "Post", id: postId }
  ]
})
```

**Benefit:** Invalidating a post ID only affects that specific post!

```javascript
// Only refetches getPostById:
invalidatesTags: [{ type: "Post", id: "specific-post-id" }]

// Only refetches getAllPosts:
invalidatesTags: [{ type: "Post", id: "LIST" }]
```

---

## 🔄 The Perfect Pattern (Copy-Paste Ready)

```javascript
import { api } from "./api"

const postsApi = api.injectEndpoints({
  endpoints: builder => ({
    // List query - only provides LIST tag
    getAllPosts: builder.query({
      query: () => "/posts",
      providesTags: [{ type: "Post", id: "LIST" }]
    }),
    
    // Detail query - only provides individual post tag
    getPostById: builder.query({
      query: (postId) => `/post/${postId}`,
      providesTags: (result, error, postId) => [
        { type: "Post", id: postId }
      ]
    }),
    
    // FREQUENT ACTION (Reactions, Votes, Likes)
    // Pattern: Optimistic update list + invalidate detail
    patchReaction: builder.mutation({
      query: ({ postId, userId, reaction, operationType }) => ({
        url: "/post/reaction",
        method: "PATCH",
        body: { postId, userId, reaction, operationType }
      }),
      async onQueryStarted({ postId, userId, reaction, operationType }, 
                           { dispatch, queryFulfilled }) {
        // Update list cache optimistically
        const patchList = dispatch(
          postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
            const post = draft.find(p => p._id === postId)
            if (post) {
              const reactions = post.reactions[reaction]
              if (operationType === "add-reaction" && !reactions.includes(userId)) {
                reactions.push(userId)
              } else if (operationType === "remove-reaction") {
                const idx = reactions.indexOf(userId)
                if (idx !== -1) reactions.splice(idx, 1)
              }
            }
          })
        )

        try {
          await queryFulfilled
        } catch {
          patchList.undo()
        }
      },
      // Invalidate detail only (different query = OK!)
      invalidatesTags: (result, error, { postId }) => [
        { type: "Post", id: postId }
      ]
    }),
    
    // CREATE POST
    // Pattern: Optimistic insert into list
    createPost: builder.mutation({
      query: (post) => ({
        url: "/post",
        method: "POST",
        body: post
      }),
      async onQueryStarted(post, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          // Add new post to list cache
          dispatch(
            postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
              draft.unshift(data.post)
            })
          )
        } catch {
          // On error, invalidate list to refetch clean data
          dispatch(
            postsApi.util.invalidateTags([{ type: "Post", id: "LIST" }])
          )
        }
      },
      invalidatesTags: []
    }),
    
    // UPDATE POST
    // Pattern: Optimistic update list + invalidate detail
    updatePost: builder.mutation({
      query: ({ postId, ...updates }) => ({
        url: "/post",
        method: "PATCH",
        body: { postId, ...updates }
      }),
      async onQueryStarted({ postId, ...updates }, { dispatch, queryFulfilled }) {
        // Update list cache
        const patchList = dispatch(
          postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
            const post = draft.find(p => p._id === postId)
            if (post) Object.assign(post, updates)
          })
        )

        try {
          await queryFulfilled
        } catch {
          patchList.undo()
        }
      },
      // Invalidate detail
      invalidatesTags: (result, error, { postId }) => [
        { type: "Post", id: postId }
      ]
    }),
    
    // DELETE POST
    // Pattern: Optimistic removal + invalidate detail
    deletePost: builder.mutation({
      query: (postId) => ({
        url: "/post",
        method: "DELETE",
        body: { postId }
      }),
      async onQueryStarted(postId, { dispatch, queryFulfilled }) {
        // Remove from list cache
        const patchList = dispatch(
          postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
            const index = draft.findIndex(p => p._id === postId)
            if (index !== -1) draft.splice(index, 1)
          })
        )

        try {
          await queryFulfilled
        } catch {
          patchList.undo()
        }
      },
      // Clear detail cache
      invalidatesTags: (result, error, postId) => [
        { type: "Post", id: postId }
      ]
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
```

---

## 📊 Decision Matrix

| Action | Update List Cache? | Invalidate List? | Invalidate Detail? | Why? |
|--------|-------------------|------------------|-------------------|------|
| **Reaction/Vote** | ✅ Yes (optimistic) | ❌ No | ✅ Yes | Instant feedback + detail stays fresh |
| **Create Post** | ✅ Yes (add new) | ❌ No | ❌ No | We have the new data |
| **Update Post** | ✅ Yes (optimistic) | ❌ No | ✅ Yes | List instant + detail fresh |
| **Delete Post** | ✅ Yes (remove) | ❌ No | ✅ Yes | List instant + clear detail |

---

## 🎬 What Happens in Each Scenario

### Scenario 1: User Clicks Reaction on List Page

```
1. User clicks ❤️
   ↓
2. List cache updated instantly (optimistic)
   → User sees immediate UI change ✅
   ↓
3. Mutation sent to server
   ↓
4. Server responds with success
   ↓
5. Detail cache invalidated
   → List NOT refetched (different tag)
   → Detail will refetch IF user visits it
   ↓
Result: 1 network request, instant UI
```

### Scenario 2: User Deletes Post

```
1. User clicks delete
   ↓
2. Post removed from list cache (optimistic)
   → User sees post disappear instantly ✅
   ↓
3. Mutation sent to server
   ↓
4. Server responds with success
   ↓
5. Detail cache invalidated/cleared
   → List NOT refetched
   ↓
Result: 1 network request, instant UI
```

### Scenario 3: User Creates Post (Then Navigates to List)

```
1. User submits form
   ↓
2. Server responds with new post data
   ↓
3. New post added to list cache
   → List updated without refetch
   ↓
4. User redirects to list
   → Sees new post immediately ✅
   ↓
Result: 1 network request, no refetch needed
```

---

## ⚠️ Common Mistakes

### ❌ Mistake 1: Update + Invalidate Same Query

```javascript
// DON'T DO THIS!
patchReaction: builder.mutation({
  async onQueryStarted(args, { dispatch, queryFulfilled }) {
    dispatch(
      postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
        // Update cache
      })
    )
    await queryFulfilled
  },
  // This will cause unnecessary refetch!
  invalidatesTags: [{ type: "Post", id: "LIST" }]  // ❌
})
```

**Result:** Cache updated → Then immediately refetched → Wasted request!

---

### ❌ Mistake 2: List Provides Individual Post IDs

```javascript
// DON'T DO THIS!
getAllPosts: builder.query({
  providesTags: (result = []) => [
    ...result.map(({ _id }) => ({ type: "Post", id: _id })),  // ❌
    { type: "Post", id: "LIST" }
  ]
})
```

**Problem:** Any post invalidation refetches entire list!

**Fix:**
```javascript
// DO THIS!
getAllPosts: builder.query({
  providesTags: [{ type: "Post", id: "LIST" }]  // ✅ Only list tag
})
```

---

### ❌ Mistake 3: Forgetting to Undo on Error

```javascript
// DON'T DO THIS!
async onQueryStarted(args, { dispatch, queryFulfilled }) {
  dispatch(
    postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
      // Update
    })
  )
  
  await queryFulfilled  // If this fails, cache stays modified! ❌
}
```

**Fix:**
```javascript
// DO THIS!
async onQueryStarted(args, { dispatch, queryFulfilled }) {
  const patchResult = dispatch(
    postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
      // Update
    })
  )
  
  try {
    await queryFulfilled
  } catch {
    patchResult.undo()  // ✅ Rollback on error
  }
}
```

---

## 🚀 Performance Comparison

### Optimistic Updates (Recommended)
```
Action: Click reaction
Network: 1 request (mutation only)
UX: Instant feedback
Time to visible change: ~0ms
```

### Simple Invalidation (Acceptable)
```
Action: Click reaction
Network: 2 requests (mutation + refetch)
UX: Loading state shown
Time to visible change: ~200-500ms
```

### Wrong Pattern (Update + Invalidate Same Query)
```
Action: Click reaction
Network: 2 requests (mutation + refetch)
UX: Flash of updated content, then refetch
Time to visible change: ~0ms, then re-renders at ~200-500ms
Result: Janky UX + wasted bandwidth ❌
```

---

## 📝 Quick Reference Checklist

Before implementing a mutation, ask:

1. **Is this action frequent?** (reactions, votes, likes)
   - YES → Use optimistic updates
   - NO → Simple invalidation is fine

2. **Does my list provide individual post IDs?**
   - YES → Change to only provide LIST tag
   - NO → Good to go!

3. **Am I updating AND invalidating the same query?**
   - YES → Pick one approach
   - NO → Good to go!

4. **Do I have error handling with undo()?**
   - YES → Good to go!
   - NO → Add try/catch with undo()

5. **Am I updating both list AND detail caches?**
   - For same query → NO, pick one
   - For different queries → YES, perfect!

---

## 🎓 Real-World Examples

### Reddit-style Upvote/Downvote
```javascript
votePost: builder.mutation({
  async onQueryStarted({ postId, voteType }, { dispatch, queryFulfilled }) {
    // Update list
    const patch = dispatch(
      postsApi.util.updateQueryData('getAllPosts', undefined, draft => {
        const post = draft.find(p => p._id === postId)
        if (post) {
          post.score += voteType === 'upvote' ? 1 : -1
        }
      })
    )
    try {
      await queryFulfilled
    } catch {
      patch.undo()
    }
  },
  invalidatesTags: (result, error, { postId }) => [
    { type: "Post", id: postId }
  ]
})
```

### Twitter-style Retweet with Count
```javascript
retweetPost: builder.mutation({
  async onQueryStarted({ postId, userId }, { dispatch, queryFulfilled }) {
    // Update both caches
    const patches = [
      dispatch(
        postsApi.util.updateQueryData('getFeed', undefined, draft => {
          const post = draft.find(p => p._id === postId)
          if (post) {
            post.retweetCount++
            post.isRetweetedByUser = true
          }
        })
      ),
      dispatch(
        postsApi.util.updateQueryData('getPostById', postId, draft => {
          draft.retweetCount++
          draft.isRetweetedByUser = true
        })
      )
    ]
    
    try {
      await queryFulfilled
    } catch {
      patches.forEach(p => p.undo())
    }
  },
  invalidatesTags: []
})
```

---

## 🔧 Debugging Tips

### Check Redux DevTools for This Sequence

**✅ Correct (Optimistic Update):**
```
1. api/queries/queryResultPatched          (cache updated)
2. api/executeMutation/pending             (mutation starts)
3. api/executeMutation/fulfilled           (mutation done)
4. api/invalidateTags                      (detail invalidated)
// NO refetch of list!
```

**❌ Wrong (Double Fetch):**
```
1. api/queries/queryResultPatched          (cache updated)
2. api/executeMutation/fulfilled           (mutation done)
3. api/invalidateTags                      (list tag invalidated)
4. api/executeQuery/pending                (⚠️ refetch starts!)
5. api/executeQuery/fulfilled              (refetch completes)
```

---

## 💡 Key Takeaways

1. **Tag invalidation is independent from manual cache updates**
   - They don't communicate
   - Invalidation always triggers refetch if query provides that tag

2. **Use Pattern 2 tag structure** (list only provides LIST tag)
   - Gives you granular control
   - Prevents unwanted refetches

3. **For frequent actions: Optimistic updates**
   - Update list cache manually
   - Invalidate detail cache (different query)
   - 1 network request, instant UI

4. **For infrequent actions: Simple invalidation is fine**
   - Less code
   - Fewer bugs
   - Users expect slight delay for create/edit/delete

5. **Always handle errors with undo()**
   - Rollback optimistic updates on failure
   - Maintains cache consistency

---

## 🎯 Remember

> **"Manual updates and tag invalidation are like two different remote controls for the same TV. Using both at once doesn't make it work better - it just causes chaos."**

Choose the right tool for each job:
- 🏃 Fast actions (reactions) → Optimistic updates
- 🚶 Slow actions (CRUD) → Simple invalidation
- 🎨 Best UX → Update list manually, invalidate detail

---

*Last updated: Based on Redux Toolkit Query (RTK Query) behavior as of 2025*