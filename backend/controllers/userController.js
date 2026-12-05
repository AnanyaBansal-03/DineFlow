const createHttpError = require("http-errors");
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config/config");

/* ================= REGISTER USER ================= */

const register = async (req, res, next) => {
    try {
        const { name, phone, email, password } = req.body;
        // The form sends the role the person wants. It is only a request:
        // the account stays Pending until an Admin approves it.
        const requestedRole = req.body.requestedRole ?? req.body.role;

        if (!name || !phone || !email || !password || !requestedRole) {
            return next(createHttpError(400, "All fields are required!"));
        }

        if (!["Waiter", "Kitchen"].includes(requestedRole)) {
            return next(createHttpError(400, "Please choose Waiter or Kitchen."));
        }

        const isUserPresent = await User.findOne({ email });

        if (isUserPresent) {
            return next(createHttpError(400, "User already exists with this email!"));
        }

        // role and status are set here on the server, never taken from the request
        const newUser = new User({
            name,
            phone,
            email,
            password,
            requestedRole,
            role: null,
            status: "Pending",
        });

        await newUser.save();

        const userResponse = newUser.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: "Account created! An admin needs to approve it before you can start.",
            data: userResponse
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors)
                .map(err => err.message)
                .join(", ");
            return next(createHttpError(400, messages));
        }
        next(error);
    }
};

/* ================= LOGIN USER ================= */

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return next(createHttpError(400, "Email and password are required!"));
        }

        const user = await User.findOne({ email });

        if (!user) {
            return next(createHttpError(401, "Invalid email or password"));
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return next(createHttpError(401, "Invalid email or password"));
        }

        if (user.status === "Disabled") {
            return next(
                createHttpError(403, "Your account has been disabled. Please contact the admin.", {
                    code: "ACCOUNT_DISABLED",
                })
            );
        }

        const accessToken = jwt.sign(
            { _id: user._id },
            config.accessTokenSecret,
            { expiresIn: "30d" }
        );

        // Set cookie (for same-domain)
        res.cookie("accessToken", accessToken, {
            maxAge: 1000 * 60 * 60 * 24 * 30,
            httpOnly: true,
            sameSite: "none",
            secure: true
        });

        const userResponse = user.toObject();
        delete userResponse.password;

        // ✅ IMPORTANT: Send token in response body for cross-domain
        res.status(200).json({
            success: true,
            message: "User logged in successfully!",
            data: userResponse,
            token: accessToken
        });

    } catch (error) {
        next(error);
    }
};

/* ================= GET USER DATA ================= */

const getUserData = async (req, res, next) => {
    try {
        const user = await User
            .findById(req.user._id)
            .select("-password");

        if (!user) {
            return next(createHttpError(404, "User not found"));
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        console.log("GET USER ERROR:", error);
        next(error);
    }
};

/* ================= LOGOUT USER ================= */

const logout = async (req, res, next) => {
    try {
        res.clearCookie("accessToken", {
            httpOnly: true,
            sameSite: "none",
            secure: true
        });

        res.status(200).json({
            success: true,
            message: "User logged out successfully!"
        });

    } catch (error) {
        console.log("LOGOUT ERROR:", error);
        next(error);
    }
};

module.exports = {
    register,
    login,
    getUserData,
    logout
};