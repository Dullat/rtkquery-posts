const userModel = require("../models/user.model")

const BadRequestError = require("../errors/badrequest.error")
const UnauthenticatedError = require("../errors/unauthorized.error")
const NotFoundError = require("../errors/notfound.error")

const getUsers = async (req, res) => {
    const users = await userModel.find().select('-password')

    res.status(200).json({
        success: true,
        message: "All the user fetched successfully...",
        users: users
    })
}

const getUserById = async (req, res) => {
    const { userId } = req.body

    if (!userId) {
        throw new BadRequestError("Please provide userId...")
    }

    const user = await userModel.findById(userId).select('-password')

    res.status(200).json({
        success: true,
        message: "User fetched successfully...",
        user: user
    })
}

module.exports = {
    getUserById,
    getUsers
}