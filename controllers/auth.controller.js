const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");

async function registerUser(req, res) {
    const { name, email, password } = req.body;

    const isUserExist = await userModel.findOne({ $or: [{ email }, { name }] })

    if (isUserExist) {
        return res.status(409).json({
            success: false,
            message: (isUserExist.email === email ? "Email already exists" : "Name already exists")
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        name,
        email,
        password: hashedPassword
    })

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })

    res.status(201).json({
        success: true,
        message: "User created successfully",
        user: { _id: user._id, name: user.name, email: user.email },
        token
    })
}

async function loginUser(req, res) {
    const { name, email, password } = req.body;

    const user = await userModel.findOne({ $or: [{ email }, { name }] });

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        })
    }

    const hashedPassword = await bcrypt.compare(password, user.password);

    if (!hashedPassword) {
        return res.status(401).json({
            success: false,
            message: "Invalid password"
        })
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })

    res.status(200).json({
        success: true,
        message: "Logged in successfully",
        user: { _id: user._id, name: user.name, email: user.email },
        token
    })
}

function logoutUser(req, res) {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    })
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    })
}

async function forgotPassword(req, res) {
    const { email } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        })
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.passwordResetToken = hashedResetToken;
    user.passwordResetExpires = Date.now() + 3600000; // 1 hour

    await user.save();

    // Here you would send the resetToken to the user's email address
    // For this example, we'll just return it in the response

    res.status(200).json({
        success: true,
        message: "Password reset token generated",
        resetToken
    })
}

module.exports = { registerUser, loginUser, logoutUser, forgotPassword }