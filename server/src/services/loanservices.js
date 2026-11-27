const mongoose = require("mongoose");

const User = require("../models/usermodels");
const Book = require("../models/bookmodels");
const Loan = require("../models/loanmodels");

const MAX_ACTIVE_LOANS = 3;
const LOAN_DURATION_DAYS = 14;

const borrowBook = async (memberId, bookId) => {
  const session = await mongoose.startSession();

  try {
    const loan = await session.withTransaction(
      async () => {
        // Step 1: Check duplicate active loan

        const existingLoan = await Loan.findOne({
          memberId,
          bookId,
          status: "active",
        }).session(session);

        if (existingLoan) {
          throw new Error("You have already borrowed this book");
        }

        // Step 2: Validate member and increase loan count

        const member = await User.findOneAndUpdate(
          {
            _id: memberId,
            role: "member",
            isActive: true,
            activeLoanCount: {
              $lt: MAX_ACTIVE_LOANS,
            },
          },
          {
            $inc: {
              activeLoanCount: 1,
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!member) {
          throw new Error(
            "Member is inactive, invalid or has reached the borrowing limit",
          );
        }

        // Step 3: Validate book and decrease inventory

        const book = await Book.findOneAndUpdate(
          {
            _id: bookId,
            isDeleted: false,
            availableCopies: {
              $gt: 0,
            },
          },
          {
            $inc: {
              availableCopies: -1,
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!book) {
          throw new Error("Book not found or no copies available");
        }

        // Step 4: Calculate loan dates

        const borrowDate = new Date();

        const dueDate = new Date(
          borrowDate.getTime() + LOAN_DURATION_DAYS * 24 * 60 * 60 * 1000,
        );

        // Step 5: Create loan document

        const [newLoan] = await Loan.create(
          [
            {
              memberId,
              bookId,
              borrowDate,
              dueDate,
              returnDate: null,
              status: "active",
            },
          ],
          {
            session,
          },
        );

        return newLoan;
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary",
      },
    );

    return loan;
  } finally {
    await session.endSession();
  }
};

//return book
const returnBook = async (memberId, loanId) => {
  const session = await mongoose.startSession();

  try {
    const loan = await session.withTransaction(
      async () => {
        // Step 1: Update the active loan

        const returnedLoan = await Loan.findOneAndUpdate(
          {
            _id: loanId,
            memberId,
            status: "active",
          },
          {
            $set: {
              status: "returned",
              returnDate: new Date(),
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!returnedLoan) {
          const existingLoan = await Loan.findOne({
            _id: loanId,
            memberId,
          }).session(session);

          if (!existingLoan) {
            throw new Error("Loan not found");
          }

          throw new Error("Book already returned");
        }

        // Step 2: Decrease member's active loan count

        const member = await User.findOneAndUpdate(
          {
            _id: memberId,
            role: "member",
            activeLoanCount: { $gt: 0 },
          },
          {
            $inc: {
              activeLoanCount: -1,
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!member) {
          throw new Error("Member loan count mismatch");
        }

        // Step 3: Restore book inventory

        const book = await Book.findOneAndUpdate(
          {
            _id: returnedLoan.bookId,
            isDeleted: false,
            $expr: {
              $lt: ["$availableCopies", "$totalCopies"],
            },
          },
          {
            $inc: {
              availableCopies: 1,
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!book) {
          throw new Error("Book inventory mismatch");
        }

        return returnedLoan;
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary",
      },
    );

    return loan;
  } finally {
    await session.endSession();
  }
};

// get my loans

const getMyLoans = async (
    memberId,
    status = "",
    page = 1,
    limit = 10
) => {

    const currentDate = new Date();

    const filter = {
        memberId
    };

    if (status === "active") {
        filter.status = "active";
    }

    if (status === "returned") {
        filter.status = "returned";
    }

    if (status === "overdue") {
        filter.status = "active";

        filter.dueDate = {
            $lt: currentDate
        };
    }

    const skip = (page - 1) * limit;

    const totalLoans = await Loan.countDocuments(filter);

    const loans = await Loan.find(filter)
        .populate("bookId", "title author isbn category")
        .sort({
            borrowDate: -1,
            _id: -1
        })
        .skip(skip)
        .limit(limit)
        .lean();

    const formattedLoans = loans.map((loan) => ({
        ...loan,
        isOverdue:
            loan.status === "active" &&
            loan.dueDate < currentDate
    }));

    return {
        loans: formattedLoans,
        totalLoans,
        totalPages: Math.ceil(totalLoans / limit),
        currentPage: page,
        limit
    };
};

// get all loans
const getAllLoans = async (
    status = "",
    page = 1,
    limit = 10
) => {

    const currentDate = new Date();

    const filter = {};

    if (status === "active") {
        filter.status = "active";
    }

    if (status === "returned") {
        filter.status = "returned";
    }

    if (status === "overdue") {
        filter.status = "active";

        filter.dueDate = {
            $lt: currentDate
        };
    }

    const skip = (page - 1) * limit;

    const totalLoans = await Loan.countDocuments(filter);

    const loans = await Loan.find(filter)
        .populate("memberId", "name email isActive")
        .populate("bookId", "title author isbn category")
        .sort({
            borrowDate: -1,
            _id: -1
        })
        .skip(skip)
        .limit(limit)
        .lean();

    const formattedLoans = loans.map((loan) => ({
        ...loan,
        isOverdue:
            loan.status === "active" &&
            loan.dueDate < currentDate
    }));

    return {
        loans: formattedLoans,
        totalLoans,
        totalPages: Math.ceil(totalLoans / limit),
        currentPage: page,
        limit
    };
};

module.exports = {
  borrowBook,
  returnBook,
  getMyLoans,
  getAllLoans
};
