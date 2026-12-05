const createHttpError = require("http-errors");
const mongoose = require("mongoose");
const User = require("../models/userModel");

const ROLES = ["Waiter", "Kitchen", "Admin"];

// Loads the target user and refuses invalid ids and the Admin's own account
const loadTarget = async (req, { allowSelf = false } = {}) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw createHttpError(404, "User not found");
    }

    // Stops an Admin from locking themselves out (and the last Admin from leaving)
    if (!allowSelf && String(req.user._id) === id) {
        throw createHttpError(400, "You cannot change your own role or status.");
    }

    const user = await User.findById(id);
    if (!user) {
        throw createHttpError(404, "User not found");
    }
    return user;
};

const publicUser = (user) => {
    const obj = user.toObject();
    delete obj.password;
    return obj;
};

/* ---------------- LIST EVERYONE ---------------- */

const listStaff = async (req, res, next) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        next(error);
    }
};

/* ---------------- APPROVE A PENDING ACCOUNT ---------------- */

const approveUser = async (req, res, next) => {
    try {
        const user = await loadTarget(req);
        const { role } = req.body;

        if (!ROLES.includes(role)) {
            return next(createHttpError(400, "Please choose Waiter, Kitchen or Admin."));
        }
        if (user.status !== "Pending") {
            return next(createHttpError(400, "This account is not waiting for approval."));
        }

        user.role = role;
        user.status = "Active";
        user.approvedBy = req.user._id;
        user.approvedAt = new Date();
        await user.save({ validateModifiedOnly: true });

        res.status(200).json({
            success: true,
            message: `${user.name} approved as ${role}.`,
            data: publicUser(user),
        });
    } catch (error) {
        next(error);
    }
};

/* ---------------- REJECT A PENDING ACCOUNT ---------------- */

const rejectUser = async (req, res, next) => {
    try {
        const user = await loadTarget(req);

        if (user.status !== "Pending") {
            return next(createHttpError(400, "Only accounts waiting for approval can be rejected."));
        }

        await user.deleteOne();

        res.status(200).json({ success: true, message: `Request from ${user.name} rejected.` });
    } catch (error) {
        next(error);
    }
};

/* ---------------- CHANGE AN APPROVED USER'S ROLE ---------------- */

const changeRole = async (req, res, next) => {
    try {
        const user = await loadTarget(req);
        const { role } = req.body;

        if (!ROLES.includes(role)) {
            return next(createHttpError(400, "Please choose Waiter, Kitchen or Admin."));
        }
        if (user.status === "Pending") {
            return next(createHttpError(400, "Approve this account first."));
        }

        user.role = role;
        await user.save({ validateModifiedOnly: true });

        res.status(200).json({
            success: true,
            message: `${user.name} is now ${role}.`,
            data: publicUser(user),
        });
    } catch (error) {
        next(error);
    }
};

/* ---------------- ENABLE / DISABLE AN ACCOUNT ---------------- */

const changeStatus = async (req, res, next) => {
    try {
        const user = await loadTarget(req);
        const { status } = req.body;

        if (!["Active", "Disabled"].includes(status)) {
            return next(createHttpError(400, "Status must be Active or Disabled."));
        }
        if (user.status === "Pending") {
            return next(createHttpError(400, "Approve or reject this account instead."));
        }

        user.status = status;
        await user.save({ validateModifiedOnly: true });

        res.status(200).json({
            success: true,
            message: `${user.name} is now ${status === "Active" ? "active" : "disabled"}.`,
            data: publicUser(user),
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { listStaff, approveUser, rejectUser, changeRole, changeStatus };
