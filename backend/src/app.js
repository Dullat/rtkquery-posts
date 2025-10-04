const express = require('express')
const app = express()


// status
app.get("/status", (req, res) => {
    res.json({
        Service: "Blog-Mern",
        Uptime: process.uptime(),
        Status: "OK",
        TimeStamp: new Date().toISOString()
    })
})

module.exports = app