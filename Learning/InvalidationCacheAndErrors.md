

## ✅ 1. ⚠️ Error Handling & Logging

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