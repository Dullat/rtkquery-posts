const express = require('express')
const router = express.Router()

// importing controllers
const { registerUser, loginUser, refreshAccessToken, userLogins } = require("../controllers/auth.controller")
const { authRefreshTokenMiddleware, authUserMiddleware } = require('../middleware/auth.middleware')

router.route('/user/register').post(registerUser)
router.route('/user/login').post(loginUser)

router.route("/user/token").get(authRefreshTokenMiddleware, refreshAccessToken)
router.route("/user/logins").get(authUserMiddleware, userLogins)

module.exports = router