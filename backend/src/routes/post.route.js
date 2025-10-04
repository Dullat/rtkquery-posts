const express = require("express")
const router = express.Router()

const { createPost } = require("../controllers/post.controller")
const { authUserMiddleware } = require("../middleware/auth.middleware")

// protected routes
router.route("/post").post(authUserMiddleware, createPost)

module.exports = router
