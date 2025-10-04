const express = require('express')
const router = express.Router()

// importing controllers
const {registerUser, loginUser} = require("../controllers/auth.controller")

router.route('/user/register').post(registerUser)
router.route('/user/login').post(loginUser)

module.exports = router