const userModel = require("../models/user.model")
const userTokenModel = require("../models/usertoken.model")
const { genAccessToken, genRefreshToken } = require("../utility/gen.tokens")

const BadRequestError = require("../errors/badrequest.error")
const UnauthenticatedError = require("../errors/unauthorized.error")

const registerUser = async (req, res) => {
    const { firstname, lastname, email, password } = req.body

    if (!firstname || !lastname || !email || !password) {
        throw new BadRequestError('Please provide creds...')
    }

    const isUserAlreadyExist = await userModel.findOne({ email })

    if (isUserAlreadyExist) {
        throw new BadRequestError("User already exists...")
    }

    const user = await userModel.create({
        firstname: firstname,
        lastname: lastname,
        email: email,
        password: password
    })

    const accessToken = genAccessToken(user)
    const refreshToken = genRefreshToken(user)

    const token = await userTokenModel.create({
        userId: user._id,
        refreshToken: refreshToken,
        userAgent: req.headers["user-agent"] || "unknown",
        ip: req.ip,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    })

    if (!token) {
        throw new UnauthenticatedError("Token gen failed...")
    }

    res
        .cookie("accessToken", accessToken, {
            httpOnly: true,
            sameSite: "none",
            secure: true,
            maxAge: 1000 * 60 * 5
        })
        .cookie("refreshToken", refreshToken, {
            httpOnly: true,
            sameSite: "none",
            secure: true,
            maxAge: 1000 * 60 * 60 * 24 * 7,
            path: "/api/auth"
        })

    res.status(201).json({
        success: true,
        message: "User created successfully",
        accessToken: accessToken,
        refreshToken: refreshToken,
        user: {
            _id: user._id,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email
        }
    })
}

module.exports = {
    registerUser
}