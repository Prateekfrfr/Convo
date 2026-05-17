// models/userModel.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        fullname: { type: String, required: true, trim: true },
        username: { type: String, required: true, unique: true, trim: true, lowercase: true },
        email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false },
        gender:   { type: String, enum: ['male', 'female'], required: true },
        profilePic: { type: String, default: '' },

        // FIX: Added these fields — they were missing, making OTP impossible to validate
        isVerified: { type: Boolean, default: false },
        otp:        { type: String,  select: false },  // never exposed in API responses
        otpExpiry:  { type: Date,    select: false },
    },
    { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;