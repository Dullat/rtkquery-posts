const express = require("express")
const router = express.Router()

const { getUserById, getUsers } = require("../controllers/user.controller")

router.route("/user").get(getUsers)
router.route("/user/:userId").get(getUserById)

module.exports = router