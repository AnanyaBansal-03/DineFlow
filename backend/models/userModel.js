const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
    name : {
        type: String,
        required: true,
        trim: true
    },

    email : {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        validate: {
            validator: function (v) {
                return /\S+@\S+\.\S+/.test(v);
            },
            message : "Email must be in valid format!"
        }
    },

    phone: {
        type : Number,
        required: true,
        validate: {
            validator: function (v) {
                return /^\d{10}$/.test(v);
            },
            message : "Phone number must be a 10-digit number!"
        }
    },

    password: {
        type: String,
        required: true,
        validate: {
            validator: function (v) {
                // Only check the format when a password is being set or changed.
                // A saved password is a bcrypt hash and must not be checked again,
                // otherwise approving, disabling or changing the role of a user fails.
                if (this && typeof this.isModified === "function" && !this.isNew && !this.isModified("password")) {
                    return true;
                }
                const passwordRegex =
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                return passwordRegex.test(v);
            },
            message :
            "Password must be at least 8 characters long and contain uppercase, lowercase, number and special character!"
        }
    },

    // Role given by an Admin. Empty until the account is approved.
    role: {
        type: String,
        enum: {
            values: ['Waiter', 'Kitchen', 'Admin'],
            message: '{VALUE} is not a valid role'
        },
        default: null
    },

    // Role the person asked for at signup (Admin can never be requested)
    requestedRole: {
        type: String,
        enum: {
            values: ['Waiter', 'Kitchen'],
            message: '{VALUE} cannot be requested at signup'
        },
        default: null
    },

    // Pending  = signed up, waiting for an Admin
    // Active   = approved, can use the app
    // Disabled = blocked by an Admin
    // Accounts created before approvals existed have no status and count as Active.
    status: {
        type: String,
        enum: ['Pending', 'Active', 'Disabled'],
        default: 'Active'
    },

    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null }
}, { timestamps : true });


/* PASSWORD HASHING MIDDLEWARE */
userSchema.pre('save', async function () {

    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);

});


module.exports = mongoose.model("User", userSchema);