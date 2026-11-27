const mongoose = require("mongoose");

// Validate member ID

const validateMemberId = (req, res, next) => {

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid member ID"
        });
    }

    next();
};

// Validate account status

const validateMemberStatus = (req, res, next) => {

    const { isActive } = req.body || {};

    if (typeof isActive !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "isActive must be a boolean"
        });
    }

    next();
};

module.exports = {
    validateMemberId,
    validateMemberStatus
};