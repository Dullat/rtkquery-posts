

# 1) Exclude in the query (recommended if you don’t need the password)

```js
// single user
const user = await User.findById(id).select('-password'); // excludes password
res.status(200).json({ success: true, user });

// list of users
const users = await User.find().select('-password');
res.json({ success: true, users });
```

If you use `lean()` you get plain JS objects (faster, and easy to mutate):

```js
const users = await User.find().select('-password').lean();
```

---

# 2) Mark password `select: false` in the schema (best practice)

```js
const userSchema = new mongoose.Schema({
  email: String,
  password: { type: String, required: true, select: false },
  name: String
});

const User = mongoose.model('User', userSchema);
```

Now `User.findById(id)` will **not** include `password` by default. If you *do* need the password (for login, hashing compare), request it explicitly: `.select('+password')`.

---

# 3) Remove password from an existing document (convert then delete)

```js
const userDoc = await User.findById(id); // has password if schema allowed
const userObj = userDoc.toObject();
delete userObj.password;
res.json({ success: true, user: userObj });
```

Or with destructuring:

```js
const { password, ...userWithoutPassword } = userDoc.toObject();
res.json({ success: true, user: userWithoutPassword });
```

For arrays:

```js
const users = await User.find(); // or with .lean()
const safeUsers = users.map(u => {
  const { password, ...rest } = u.toObject();
  return rest;
});
res.json({ success: true, users: safeUsers });
```

---

# 4) Use a utility like `lodash.omit`

```js
const _ = require('lodash');
const userObj = userDoc.toObject();
res.json({ success: true, user: _.omit(userObj, ['password']) });
```

---

# 5) Use `toJSON` / `toObject` transform on schema (global automatic removal)

You can add a transform so every `toJSON()`/`toObject()` call removes the password automatically:

```js
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  }
});
```

Then `res.json(userDoc)` (which calls `toJSON`) will not include `password`.

---

## Extra tips / security

* Prefer **not** to rely on `delete` on the document (`userDoc.password = undefined`) — convert to object first (`toObject()`/`lean()`).
* Use `select: false` in schema for defense-in-depth.
* Don’t forget other sensitive fields (tokens, reset keys, SSNs). Remove them too.
* When logging, never log full user objects with password or tokens.

