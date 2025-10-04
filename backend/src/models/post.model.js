const mongoose = required('mongoose')

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    tags: {
        type: [String],
        default: []
    },
    reactions: {
        heart: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],
        rocket: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],
        thumbsup: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }]
    },
}, {
    timestamps: true
})

module.exports = mongoose.model('Post', postSchema)