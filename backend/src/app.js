const express = require('express')
const app = express()

//error
const NotFoundError = require('./errors/notfound.error')
const errorHandler = require('./middleware/error.middleware')

// #### middleware #######
app.use(express.json())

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