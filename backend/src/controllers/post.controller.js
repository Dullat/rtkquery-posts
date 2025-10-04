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

const deletePost = async (req, res) => {
    const { postId } = req.body

    if (!postId) {
        throw new BadRequestError("No post Id provided...")
    }

    const post = await postModel.findById(postId)

    if (!post) {
        throw new BadRequestError("Post does not exist...")
    }

    await postModel.findByIdAndDelete(postId)

    res.status(200).json({
        success: true,
        message: "Post deleted successfully...",
    })
}

const patchReactions = async (req, res) => {
    const { postId, userId, reaction, operationType } = req.body

    if (!postId || !userId || !reaction) {
        throw new BadRequestError("Missing postId, userId or reaction")
    }

    const allowedReactions = ["heart", "rocket", "thumbsup"];
    if (!allowedReactions.includes(reaction)) {
        throw new BadRequestError("Invalid reaction type");
    }

    const post = await postModel.findById(postId)

    if (!post) {
        throw new BadRequestError("Post does not exist...")
    }

    let updatedPost;

    if (operationType === "add-reaction") {
        updatedPost = await postModel.findByIdAndUpdate(postId, {
            $addToSet: { [`reactions.${reaction}`]: userId }
        }, {
            new: true
        })
    } else if (operationType === "remove-reaction") {
        updatedPost = await postModel.findByIdAndUpdate(postId, {
            $pull: {
                [`reactions.${reaction}`]: userId
            }
        }, {
            new: true
        })
    } else {
        throw new BadRequestError("something went wrong")
    }

    console.log(updatedPost)

    res.status(200).json(
        {
            success: true,
            message: "Reaction updated successfully...",
            post: updatedPost
        }
    )
}

const getPostById = async (req, res) => {
    const { postId } = req.params;

    if (!postId) {
        throw new BadRequestError("No postId provided");
    }

    const post = await postModel.findById(postId)
        .populate("author", "firstname lastname email")
        .lean()

    if (!post) {
        throw new NotFoundError("Post not found");
    }

    res.status(200).json({
        success: true,
        post,
    })
}

const getAllPosts = async (req, res) => {
    const posts = await postModel.find({})
        .populate("author", "firstname lastname email")
        .sort({ createdAt: -1 })
        .lean();

    res.status(200).json({
        success: true,
        total: posts.length,
        posts,
    })
}


module.exports = {
    createPost,
    updatePost,
    deletePost,
    patchReactions,
    getAllPosts,
    getPostById
}