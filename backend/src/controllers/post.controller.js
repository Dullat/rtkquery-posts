const postModel = require("../models/post.model")
const userModel = require("../models/user.model")

const BadRequestError = require("../errors/badrequest.error")
const UnauthenticatedError = require("../errors/unauthorized.error")
const NotFoundError = require("../errors/notfound.error")

const createPost = async (req, res) => {
    const { title, content, tags } = req.body

    if (!title || !content) {
        throw new BadRequestError("Please provide title and content...")
    }

    const post = await postModel.create({
        title: title,
        content: content,
        author: req.userId,
        tags: tags,
    })

    if (!post) {
        throw new Error("Post creation failed")
    }

    res.status(201).json({
        message: "created successfully...",
        success: true,
        post: {
            postId: post._id,
            title: post.title,
            content: post.content,
        }
    })
}

module.exports = {
    createPost
}