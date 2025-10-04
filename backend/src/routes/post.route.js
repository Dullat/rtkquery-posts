const express = require("express")
const router = express.Router()

const { createPost, updatePost } = require("../controllers/post.controller")
const { authUserMiddleware } = require("../middleware/auth.middleware")

// protected routes
router.route("/post").post(authUserMiddleware, createPost).patch(authUserMiddleware, updatePost)

module.exports = router
