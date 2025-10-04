const mongoose = require('mongoose')

const mongoDb = async () => {
    await mongoose.connect("mongodb://localhost:27017/blog")
    console.log("Mongo Connected...")
}

module.exports = mongoDb