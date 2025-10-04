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

const updatePost = async (req, res) => {
    const { postId, title, content } = req.body

    if (!postId || !title || !content) {
        throw new BadRequestError("Please provide title and content...")
    }

    const post = await postModel.findById(postId)

    if (!post) {
        throw new BadRequestError("Post does not exist...")
    }

    const updatePost = await postModel.findByIdAndUpdate(postId, {
        title: title,
        content: content
    }, {
        new: true
    })

    res.status(200).json({
        success: true,
        message: "Post updated successfully",
        post: updatePost
    })
}

const deletePost = async(req, res) => {
    const {postId} = req.body

    if(!postId){
        throw new BadRequestError("No post Id provided...")
    }

    const post = await postModel.findById(postId)

    if(!post) {
        throw new BadRequestError("Post does not exist...")
    }

    await postModel.findByIdAndDelete(postId)

    res.status(200).json({
        success: true,
        message: "Post deleted successfully...",
    })
}

module.exports = {
    createPost,
    updatePost,
    deletePost
}