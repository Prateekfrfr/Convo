// controllers/authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../Models/userModel.js';
import { sendOTPEmail } from '../services/emailService.js';

const generateOTP = () =>
    Math.floor(100000 + Math.random() * 900000).toString();

const signToken = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, {
        expiresIn: '7d',
    });
    res.cookie('jwt', token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'strict',
        // FIX: was checking SECURE=Development string — this correctly uses NODE_ENV
        secure: process.env.NODE_ENV === 'production',
    });
    return token;
};

// ── REGISTER ──────────────────────────────────────────────────────────────────
export const register = async (req, res) => {
    try {
        const { fullname, username, email, password, confirmPassword, gender } = req.body;

        if (!fullname || !username || !email || !password || !confirmPassword || !gender) {
            return res.status(400).json({ message: 'Please fill in all fields' });
        }
        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Block if already verified
        const existingVerified = await User.findOne({ email, isVerified: true });
        if (existingVerified) {
            return res.status(409).json({ message: 'Email is already registered' });
        }

        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return res.status(409).json({ message: 'Username is already taken' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        // Upsert unverified record so same email can re-attempt registration
        let user = await User.findOne({ email, isVerified: false });
        if (user) {
            user.fullname = fullname;
            user.username = username;
            user.password = hashedPassword;
            user.gender = gender;
            user.otp = otp;
            user.otpExpiry = otpExpiry;
            await user.save();
        } else {
            const boyAvatar = `https://avatar.iran.liara.run/public/boy?username=${username}`;
            const girlAvatar = `https://avatar.iran.liara.run/public/girl?username=${username}`;
            user = await User.create({
                fullname, username, email, password: hashedPassword, gender,
                profilePic: gender === 'male' ? boyAvatar : girlAvatar,
                isVerified: false,
                otp,
                otpExpiry,
            });
        }

        // FIX: actually send the OTP — this was the root cause of emails not arriving
        await sendOTPEmail(email, otp);

        res.status(201).json({
            message: 'Registration successful. Check your email for the OTP.',
            email,
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// ── VERIFY OTP ────────────────────────────────────────────────────────────────
export const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }

        // Must select otp/otpExpiry explicitly since they have select:false
        const user = await User.findOne({ email }).select('+otp +otpExpiry +password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.isVerified) {
            return res.status(400).json({ message: 'Email is already verified' });
        }
        if (!user.otp || user.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }
        if (user.otpExpiry < new Date()) {
            return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();

        const token = signToken(user._id, res);

        res.status(200).json({
            message: 'Email verified successfully',
            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            email: user.email,
            gender: user.gender,
            profilePic: user.profilePic,
            token,
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({ message: 'Server error during OTP verification' });
    }
};

// ── RESEND OTP ────────────────────────────────────────────────────────────────
export const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email }).select('+otp +otpExpiry');
        if (!user) {
            return res.status(404).json({ message: 'No account found for this email' });
        }
        if (user.isVerified) {
            return res.status(400).json({ message: 'Email is already verified' });
        }

        const otp = generateOTP();
        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        await sendOTPEmail(email, otp);

        res.status(200).json({ message: 'New OTP sent to your email' });
    } catch (error) {
        console.error('Resend OTP error:', error);
        res.status(500).json({ message: 'Server error while resending OTP' });
    }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Please fill in all fields' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            // FIX: generic message to not reveal account existence
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // FIX: block login if email not verified — this was the security hole
        if (!user.isVerified) {
            return res.status(403).json({
                message: 'Please verify your email before logging in',
                requiresVerification: true,
                email: user.email,
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = signToken(user._id, res);

        res.status(200).json({
            message: 'Login successful',
            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            email: user.email,
            gender: user.gender,
            profilePic: user.profilePic,
            token,
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// ── LOGOUT ────────────────────────────────────────────────────────────────────
export const logout = async (req, res) => {
    try {
        res.clearCookie('jwt');
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ message: 'Server error during logout' });
    }
};

// ── CHECK AUTH ────────────────────────────────────────────────────────────────
export const checkAuth = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password -otp -otpExpiry');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json(user);
    } catch (error) {
        console.error('Check auth error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};