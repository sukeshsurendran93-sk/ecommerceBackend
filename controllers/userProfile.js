import User from "../models/user.js";
import Order from "../models/order.js";

const getUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            const error = new Error("User not found");
            error.status = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (err) {
        next(err);
    }
};

const updateUserProfile = async (req, res, next) => {
    try {
        const { name, phoneNumber, email } = req.body;
        const updateData = {};

        if (name) updateData.name = name;
        if (phoneNumber) updateData.phoneNumber = phoneNumber;
        if (email) updateData.email = email;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updateData,
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            const error = new Error("User not found");
            error.status = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user,
        });
    } catch (err) {
        next(err);
    }
};

const deleteUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            const error = new Error("User not found");
            error.status = 404;
            return next(error);
        }

        await Order.deleteMany({ user: req.user.id });
        await User.findByIdAndDelete(req.user.id);

        res.status(200).json({
            success: true,
            message: "User profile and associated orders deleted successfully",
        });
    } catch (err) {
        next(err);
    }
};

export { getUserProfile, updateUserProfile, deleteUserProfile };