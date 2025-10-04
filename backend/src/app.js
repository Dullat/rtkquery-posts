const express = require('express')
const app = express()

// importing error handlers
const NotFoundError = require('./errors/notfound.error')
const errorHandler = require('./middleware/error.middleware')

// importing routes
const userRouter = require("./routes/auth.route")

// ############### middleware ###########################################
app.use(express.json())

// ############### Serving ##############################################
app.use("/api/auth", userRouter)

// status
app.get("/status", (req, res) => {
    res.json({
        Service: "Blog-Mern",
        Uptime: process.uptime(),
        Status: "OK",
        TimeStamp: new Date().toISOString()
    })
})


// ############### Handling Errors and Undefinded Routes #################
app.use((req, res, next) => {
    next(new NotFoundError(`${req.originalUrl} does not exist...`))
})
app.use(errorHandler)

module.exports = app