// backend/middlewares/tokenVerification.js
const createHttpError = require("http-errors");
const jwt = require("jsonwebtoken");
const config = require("../config/config");
const User = require("../models/userModel");

// Finds the user from the cookie or the Authorization header.
// Pending users get through this step only; see requireApproved below.
const isVerifiedUser = async (req, res, next) => {
    try {
        // Try to get token from cookie first
        let token = req.cookies?.accessToken;

        // If not in cookie, try Authorization header
        if (!token) {
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith('Bearer ')) {
                token = authHeader.substring(7);
            }
        }

        if (!token) {
            return next(createHttpError(401, "Authentication required!"));
        }

        const decodeToken = jwt.verify(token, config.accessTokenSecret);

        const user = await User.findById(decodeToken._id);
        if (!user) {
            return next(createHttpError(401, "User not found!"));
        }

        if (user.status === "Disabled") {
            return next(
                createHttpError(403, "Your account has been disabled. Please contact the admin.", {
                    code: "ACCOUNT_DISABLED",
                })
            );
        }

        req.user = user;
        next();

    } catch (error) {
        next(createHttpError(401, "Invalid or expired token!"));
    }
};

// Blocks accounts that an Admin has not approved yet
const requireApproved = (req, res, next) => {
    if (req.user.status === "Pending" || !req.user.role) {
        return next(
            createHttpError(403, "Your account is waiting for admin approval.", {
                code: "ACCOUNT_PENDING",
            })
        );
    }
    next();
};

// Allows only the listed roles, e.g. requireRole("Admin", "Waiter")
const requireRole = (...roles) => [
    isVerifiedUser,
    requireApproved,
    (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(
                createHttpError(403, `${req.user.role} accounts cannot do this.`, {
                    code: "ROLE_NOT_ALLOWED",
                })
            );
        }
        next();
    },
];

// Any approved user, whatever the role
const requireActive = [isVerifiedUser, requireApproved];

module.exports = { isVerifiedUser, requireApproved, requireRole, requireActive };
