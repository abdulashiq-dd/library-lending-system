const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
    {
        memberId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        bookId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: true
        },

        borrowDate: {
            type: Date,
            default: Date.now
        },

        dueDate: {
            type: Date,
            required: true
        },

        returnDate: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: ["active", "returned"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate active loans for the same member and book
loanSchema.index(
    { memberId: 1, bookId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "active"
        }
    }
);

const Loan = mongoose.model("Loan", loanSchema);

module.exports = Loan;