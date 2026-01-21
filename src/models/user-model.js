const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    password: {
        type: String,
        required: false  // Make password optional for Google auth users
    },
    googleId: {
        type: String,
        required: false,
        unique: true,
        sparse: true  // Allows multiple null values
    },
    photoURL: {
        type: String,
        required: false
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local'
    },
    token: {
        type: String,
        required: false
    }
});

userSchema.pre('save', async function () {
    if (!this.isModified('password') || !this.password) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    if (!this.password) return false;
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAuthToken = function () {
    const token = jwt.sign(
        {
            userId: this._id,
            email: this.email
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
    return token;
}

module.exports = mongoose.model('User', userSchema);
// module.exports = User;