const {
  borrowBook,
  returnBook,
  getMyLoans,
  getAllLoans,
} = require("../services/loanservices");

const borrow = async (req, res) => {
  try {
    const memberId = req.user._id;

    const { bookId } = req.body;

    const loan = await borrowBook(memberId, bookId);

    return res.status(201).json({
      success: true,
      message: "Book borrowed successfully",
      data: loan,
    });
  } catch (error) {
    if (
      error.message === "You have already borrowed this book" ||
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "You have already borrowed this book",
      });
    }

    if (
      error.message ===
      "Member is inactive, invalid or has reached the borrowing limit"
    ) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "Book not found or no copies available") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// return book
const returnLoan = async (req, res) => {
  try {
    const memberId = req.user._id;

    const loanId = req.params.id;

    const loan = await returnBook(memberId, loanId);

    return res.status(200).json({
      success: true,
      message: "Book returned successfully",
      data: loan,
    });
  } catch (error) {
    if (error.message === "Loan not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "Book already returned") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message === "Member loan count mismatch" ||
      error.message === "Book inventory mismatch"
    ) {
      console.error(error);

      return res.status(409).json({
        success: false,
        message: "Loan or inventory inconsistency. Contact the librarian",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// my loans
const myLoans = async (req, res) => {
  try {
    const memberId = req.user._id;

    const { status = "", page = "1", limit = "10" } = req.query;

    const allowedStatuses = ["", "active", "returned", "overdue"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan status",
      });
    }

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(limitNumber) ||
      pageNumber > 100000 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page or limit exceeds allowed range",
      });
    }

    const result = await getMyLoans(memberId, status, pageNumber, limitNumber);

    return res.status(200).json({
      success: true,
      message: "Loan history retrieved successfully",
      count: result.loans.length,
      pagination: {
        totalLoans: result.totalLoans,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
        limit: result.limit,
      },
      data: result.loans,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// get all loans
const allLoans = async (req, res) => {
  try {
    const { status = "", page = "1", limit = "10" } = req.query;

    const allowedStatuses = ["", "active", "returned", "overdue"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan status",
      });
    }

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(limitNumber) ||
      pageNumber > 100000 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page or limit exceeds allowed range",
      });
    }

    const result = await getAllLoans(status, pageNumber, limitNumber);

    return res.status(200).json({
      success: true,
      message: "All loans retrieved successfully",
      count: result.loans.length,
      pagination: {
        totalLoans: result.totalLoans,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
        limit: result.limit,
      },
      data: result.loans,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  borrow,
  returnLoan,
  myLoans,
  allLoans,
};
