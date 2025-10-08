const express = require("express")
const router = express.Router()

const { createPost, updatePost, deletePost, patchReactions, getAllPosts, getPostById } = require("../controllers/post.controller")
const { authUserMiddleware } = require("../middleware/auth.middleware")

router.route("/post").get(getAllPosts)
router.route("/post/:postId").get(getPostById)

// protected routes
router.route("/post/reaction").patch(authUserMiddleware, patchReactions)
router.route("/post").post(authUserMiddleware, createPost).patch(authUserMiddleware, updatePost).delete(authUserMiddleware, deletePost)

module.exports = router
