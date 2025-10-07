

* ✅ Invalidation logic
* 🔁 When and how cache refetching happens
* ⚠️ Error handling (console logs, status codes, etc.)
* 🧠 Real-world tips for clean and robust RTK Query setup

---

# 📘 RTK Query Deep Guide (Part 2) — Invalidation, Cache, Errors, and Debugging

---

## ✅ 1. 🔁 **How Invalidation Works in RTK Query**

RTK Query uses a **tag system** to manage cache and refetches.

### ➕ `providesTags` — used in queries

* Declares what **tags** this query is providing to the cache.

```js
getPostById: builder.query({
  query: (id) => `/post/${id}`,
  providesTags: (result, error, id) => [
    { type: 'Post', id }
  ]
})
```

---

### 🔁 `invalidatesTags` — used in mutations

* Tells RTK Query which tags to **invalidate** after the mutation.
* Triggers refetching of any **active query** that `provides` the same tag.

```js
updatePost: builder.mutation({
  query: ({ id, ...patch }) => ({
    url: `/post/${id}`,
    method: 'PATCH',
    body: patch
  }),
  invalidatesTags: (result, error, { id }) => [
    { type: 'Post', id }
  ]
})
```

### ⚙️ RTK Query behavior:

| You invalidate...                | RTK Query will...                      |
| -------------------------------- | -------------------------------------- |
| `{ type: 'Post', id: 'abc123' }` | Refetch only `getPostById('abc123')`   |
| `{ type: 'Post', id: 'LIST' }`   | Refetch `getAllPosts()`                |
| Both                             | Refetch both single post and post list |

---

## 🧠 Best Practice

When doing mutations like update/delete:

```js
invalidatesTags: (result, error, { id }) => [
  { type: 'Post', id },
  { type: 'Post', id: 'LIST' } // only if list is shown somewhere
]
```

This keeps both **single post** and **post list** in sync without manual refetches.

---

## ✅ 2. ⚠️ Error Handling & Logging

### Queries & Mutations give you:

* `isError` – `true` if an error occurred
* `error` – contains the actual error object
* `isSuccess` – `true` when the request is successful
* `isLoading` – `true` when request is in progress

---

### 🔍 Query Example:

```js
const { data, isError, isLoading, error } = useGetAllPostsQuery()

if (isError) {
  console.error("🔴 Query error:", error)
}
```

---

### 🔐 Mutation Example:

```js
const [login, { isLoading, isError, error }] = useLoginMutation()

const handleLogin = async () => {
  const res = await login({ email, password })

  if (res.error) {
    console.error("❌ Login failed:", res.error)
  } else {
    console.log("✅ Logged in:", res.data.user)
  }
}
```

---

### 🧠 `error` object contains:

Depending on your backend, this usually includes:

```js
{
  status: 401,
  data: {
    message: "Invalid credentials"
  }
}
```

You can extract it like:

```js
if (error) {
  console.error("Status:", error.status)
  console.error("Message:", error.data?.message)
}
```

---

### ✅ Good Pattern for Central Error Logging

```js
if (isError) {
  const status = error?.status
  const message = error?.data?.message || "Something went wrong"
  console.error(`❌ Error ${status}: ${message}`)
}
```

---

## ✅ 3. 🧪 Debugging Cache & Invalidation

To verify if cache invalidation is working correctly:

### 🔹 Use Redux DevTools:

1. Open DevTools → Redux tab
2. Look for `api/queries`
3. Expand to see each endpoint and its cached state

---

### 🔹 Log inside `transformResponse`:

```js
getPostById: builder.query({
  query: (id) => `/post/${id}`,
  transformResponse: (res) => {
    console.log("🟢 Fetched post:", res)
    return res.post
  }
})
```

If this logs every time you visit a page → the post is refetching
If it doesn't log → it's using **cache**

---

### 🔁 Want to Force Refetch?

```js
useGetPostByIdQuery(postId, {
  refetchOnMountOrArgChange: true
})
```

Also:

```js
dispatch(api.util.invalidateTags([{ type: 'Post', id: postId }]))
```

This will trigger a manual invalidation and refetch.

---

## ✅ 4. Real-World Example of All Together

### `getAllPosts`

```js
getAllPosts: builder.query({
  query: () => "/post",
  transformResponse: (res) => res.posts,
  providesTags: (result) =>
    result
      ? [
          ...result.map(post => ({ type: "Post", id: post._id })),
          { type: "Post", id: "LIST" }
        ]
      : [{ type: "Post", id: "LIST" }]
})
```

---

### `getPostById`

```js
getPostById: builder.query({
  query: (postId) => `/post/${postId}`,
  transformResponse: res => res.post,
  providesTags: (result, error, postId) => [
    { type: 'Post', id: postId }
  ]
})
```

---

### `updatePost`

```js
updatePost: builder.mutation({
  query: ({ id, ...patch }) => ({
    url: `/post/${id}`,
    method: 'PATCH',
    body: patch
  }),
  invalidatesTags: (result, error, { id }) => [
    { type: 'Post', id },
    { type: 'Post', id: 'LIST' } // only if needed
  ]
})
```

---

## ✅ 5. How to Know When a Request is Made or Not?

You can tell if a **network request happens**:

* By watching the console (`transformResponse` logs)
* Or using the **Network tab** in browser dev tools
* Or checking Redux DevTools > api > queries > status

---

## 🧠 Final Tips

* ✅ Use `id: "LIST"` tag to refetch entire collections
* ✅ Use individual `{ id }` tags to target only one entity
* ✅ `transformResponse` is great for shaping response and adding debug logs
* ✅ Prefer invalidating instead of manual refetches
* ✅ Use `isError` + `error` for clean error displays in UI

---

