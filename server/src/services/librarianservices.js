const User = require("../models/usermodels");

const promoteToLibrarian = async (email) => {

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (!existingUser) {
        throw new Error("User not found");
    }

    if (existingUser.role === "librarian") {
        throw new Error("User is already a librarian");
    }

    if (!existingUser.isActive) {
        throw new Error("User account is deactivated");
    }

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: existingUser._id,
            role: "member",
            isActive: true,
            activeLoanCount: 0
        },
        {
            $set: {
                role: "librarian"
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!updatedUser) {
        throw new Error(
            "User cannot be promoted. Check active loans or account status"
        );
    }

    return {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        isActive: updatedUser.isActive
    };
};

module.exports = {
    promoteToLibrarian
};