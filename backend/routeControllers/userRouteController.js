import User from '../Models/userModel.js';
import bcrypt from 'bcryptjs';
import jwtToken from '../utils/jwtWebToken.js';
import { sendOtpEmail } from '../utils/sendEmail.js';

export const userRegister = async (req, res) => {

    try {

        const {
            fullname,
            username,
            gender,
            email,
            password,
            profilepic: userProfilePic
        } = req.body;

        if (!fullname || !username || !email || !password) {

            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const user = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (user) {

            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        const profilepic =
            userProfilePic ||
            `https://dummyimage.com/300.png/09f/fff&text=${username}`;

        // GENERATE OTP

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        // SEND OTP EMAIL

        try {
            await sendOtpEmail(email, otp);
        } catch (emailError) {
            console.error("Failed to send OTP email:", emailError);
            return res.status(500).json({
                success: false,
                message: 'Failed to send OTP. Please check your email and try again.'
            });
        }

        // CREATE USER

        const newUser = new User({

            fullname,
            username,
            gender,
            email,
            password: hashedPassword,
            profilepic,

            otp,
            otpExpiry: Date.now() + 5 * 60 * 1000,

            isVerified: false
        });

        await newUser.save();

        return res.status(201).json({

            success: true,
            message: 'OTP sent successfully',
            email: newUser.email
        });

    } catch (error) {

        console.error('Error in user registration:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

export const verifyOtp = async (req, res) => {

    try {

        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.otp !== otp) {

            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        if (user.otpExpiry < Date.now()) {

            return res.status(400).json({
                message: "OTP expired"
            });
        }

        user.isVerified = true;

        user.otp = null;
        user.otpExpiry = null;

        await user.save();

        jwtToken(user._id, res);

        return res.status(200).json({

            success: true,
            message: "OTP verified successfully",

            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            email: user.email,
            gender: user.gender,
            profilepic: user.profilepic,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

export const resendOtp = async (req, res) => {

    try {

        const { email } = req.body;

        if (!email) {

            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.isVerified) {

            return res.status(400).json({
                message: "User already verified"
            });
        }

        // GENERATE NEW OTP

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        // SEND OTP EMAIL

        try {
            await sendOtpEmail(email, otp);
        } catch (emailError) {
            console.error("Failed to send OTP email:", emailError);
            return res.status(500).json({
                success: false,
                message: 'Failed to send OTP. Please check your email and try again.'
            });
        }

        // UPDATE OTP IN USER

        user.otp = otp;
        user.otpExpiry = Date.now() + 5 * 60 * 1000;

        await user.save();

        return res.status(200).json({

            success: true,
            message: "OTP sent successfully",
            email: user.email
        });

    } catch (error) {

        console.error('Error in resend OTP:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

export const userLogin = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        if (!user.isVerified) {

            return res.status(400).json({
                message: 'Please verify your email first'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {

            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        jwtToken(user._id, res);

        return res.status(200).json({

            message: 'User logged in successfully',

            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            email: user.email,
            gender: user.gender,
            profilepic: user.profilepic,
        });

    } catch (error) {

        console.error('Error in user login:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

export const userLogout = async (req, res) => {

    try {

        res.cookie('jwt', '', {
            maxAge: 0,
        });

        return res.status(200).json({
            message: 'User logged out successfully'
        });

    } catch (error) {

        console.error('Error in user logout:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};