const express = require('express')
const router = express.Router()

// importing controllers
const {registerUser} = require("../controllers/auth.controller")

router.route('/user/register').post(registerUser)

module.exports = router