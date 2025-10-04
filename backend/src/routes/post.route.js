const express = require("express")
const router = express.Router()

const { createPost, updatePost, deletePost } = require("../controllers/post.controller")
const { authUserMiddleware } = require("../middleware/auth.middleware")

// protected routes
router.route("/post").post(authUserMiddleware, createPost).patch(authUserMiddleware, updatePost).delete(authUserMiddleware, deletePost)

module.exports = router
