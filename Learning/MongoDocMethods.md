

---

## 🔍 What's `userSchema.methods`?

In Mongoose, you can define **instance methods** on a schema like this:

```js
userSchema.methods.someMethod = function () { ... };
```

This means every **document (record)** created from that schema will have access to that method — like an object method in OOP.

---

## ✅ Your Code Explained:

```js
userSchema.methods.createJWT = function () {
  return jwt.sign(
    { userId: this._id, name: this.name },
    process.env.JWT_SECRET,
    { expiresIn: "2d" }
  );
};
```

* `this` refers to the **current user document** (from the database).
* You're using it to sign a JWT token **based on the user's ID and name**.
* You can now call `user.createJWT()` wherever you have a user instance.

---

## ✅ How Is This Different from a Regular Function?

### 🧾 Option 1: Method on Schema (what you're doing)

```js
const user = await User.findById(id);
const token = user.createJWT(); // uses the user instance directly
```

* ✅ Cleaner syntax
* ✅ Tied to the actual user object
* ✅ No need to pass `user._id` and `user.name` manually
* ✅ Follows object-oriented principles (each user "knows how" to create its own token)

---

### 🧾 Option 2: Regular Function (standalone utility)

```js
function createJWT(user) {
  return jwt.sign(
    { userId: user._id, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "2d" }
  );
}

const user = await User.findById(id);
const token = createJWT(user); // must pass the user manually
```

* ❌ Requires passing the user object every time
* ✅ Better for pure functions and when logic is completely separate
* ✅ Slightly more testable in isolation
* 👎 Slightly more boilerplate

---

## ⚖️ Which One to Use?

| Situation                                                                 | Best Choice                                                     |
| ------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Logic is tightly bound to the document (e.g. generate a token for a user) | `schema.methods` (like your example) ✅                          |
| Logic is more general-purpose or stateless                                | Plain function                                                  |
| You're using services / controllers to handle logic                       | You may mix both (methods for convenience, functions for reuse) |

---

## 🧠 Bonus: What About `statics`?

* `userSchema.methods` = used on **instances** (documents)
* `userSchema.statics` = used on **the model** itself

```js
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email });
};

const user = await User.findByEmail("dullat@example.com");
```

---

## ✅ Final Thought

You're doing it right. `userSchema.methods.createJWT` is:

* Clean
* Readable
* Practical
* Tied to each user document

It's a **real-world, professional approach** to structuring model-related logic.
