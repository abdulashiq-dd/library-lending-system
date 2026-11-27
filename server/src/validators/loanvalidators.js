const mongoose = require("mongoose");

const validateBorrow = (req, res, next) => {

    const { bookId } = req.body || {};

    if (
        typeof bookId !== "string" ||
        !mongoose.isObjectIdOrHexString(bookId)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid book ID"
        });
    }

    next();
};

// return book validation
const validateLoanId = (req, res, next) => {

    const { id } = req.params;

    if (
        typeof id !== "string" ||
        !mongoose.isObjectIdOrHexString(id)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid loan ID"
        });
    }

    next();
};

module.exports = {
    validateBorrow,validateLoanId
};