require('dotenv').config()
const jwt = require("jsonwebtoken")

const userModel = require("../models/user.model")

const BadRequestError = require("../errors/badrequest.error")

const authUserMiddleware = async (req, res, next) => {
    const accessToken = req.cookies.accessToken || req.headers.authorization?.replace("Bearer ", "")

    if (!accessToken) {
        throw new BadRequestError("No token provided")
    }

    try {
        const decoded = jwt.verify(accessToken, process.env.JWT_SECRET)
        console.log(decoded)
        const user = await userModel.findById(decoded.userId)
        req.userId = user._id
        next()
    } catch (error) {
        console.log(error)
        throw new Error("something went wrong")
    }
}

module.exports = {
    authUserMiddleware
}