// middleware/protectRoute.js
import jwt from 'jsonwebtoken';
import User from '../Models/userModel.js';

export const protectRoute = async (req, res, next) => {
    try {
        // FIX: support both cookie-based auth AND Bearer token auth
        // (the frontend stores token in localStorage AND sends it as a cookie)
        const token =
            req.cookies?.jwt ||
            req.headers?.authorization?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized: no token' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        const user = await User.findById(decoded.userId).select('-password -otp -otpExpiry');

        if (!user) {
            return res.status(401).json({ message: 'Unauthorized: user not found' });
        }

        // FIX: also block unverified users from protected routes
        if (!user.isVerified) {
            return res.status(403).json({ message: 'Please verify your email first' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('protectRoute error:', error.message);
        res.status(401).json({ message: 'Unauthorized: invalid token' });
    }
};