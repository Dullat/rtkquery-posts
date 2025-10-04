const mongoose = required('mongoose')

const adminSchema = new mongoose.Schema({
    firstname: {
        type: String,
        required: true,
        trim: true
    },
    lastname: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, "Plz provide email"],
        unique: true,
    },
    password: {
        type: String,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'admin'
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('Admin', adminSchema)