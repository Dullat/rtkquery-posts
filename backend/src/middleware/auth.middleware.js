require('dotenv').config()
const jwt = require("jsonwebtoken")

const userModel = require("../models/user.model")
const userTokenModel = require("../models/usertoken.model")

const BadRequestError = require("../errors/badrequest.error")
const UnauthorizedError = require('../errors/unauthorized.error')

const authUserMiddleware = async (req, res, next) => {
    const accessToken = req.cookies.accessToken || req.headers.authorization?.replace("Bearer ", "")

    if (!accessToken) {
        return next(new BadRequestError("No token provided"))
    }

    try {
        const decoded = jwt.verify(accessToken, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId)
        if(!user){
            return next(new BadRequestError("No user found..."))
        }

        req.userId = user._id
        next()
    } catch (error) {
        console.log(error, "this was error", error.name)
        if(error.name === "TokenExpiredError"){
            throw new UnauthorizedError("Token expired")
        }
        throw new Error("something went wrong")
    }
}

const authRefreshTokenMiddleware = async (req, res, next) => {
    const refreshToken = req.cookies.refreshToken || req.headers.authorization?.replace("Bearer ", "")

    if (!refreshToken) {
        throw new BadRequestError("No token provided...")
    }

    try {
        const payload = jwt.verify(refreshToken, process.env.JWT_SECRET)
        const dbToken = await userTokenModel.findOne({
            userId: payload.userId,
            refreshToken: refreshToken
        })

        if (!payload || !dbToken) {
            throw new Error("Refresh token expired or its not correct!")
        }

        // console.log(dbToken.userId, "\n", payload.userId)

        req.userId = payload.userId
        next()
    } catch (error) {
        throw new UnauthorizedError(error)
    }

}

module.exports = {
    authUserMiddleware,
    authRefreshTokenMiddleware
}