const express = require("express");

const authenticate = require("../middlewares/authmiddleware");
const authorize = require("../middlewares/rolemiddleware");
const requireActive = require("../middlewares/activemiddleware");

const {
  validateBorrow,
  validateLoanId,
} = require("../validators/loanvalidators");

const { borrow, returnLoan , myLoans ,   allLoans} = require("../controllers/loancontrollers");

const router = express.Router();

// Borrow a book
router.post(
  "/borrow",
  authenticate,
  authorize("member"),
  requireActive,
  validateBorrow,
  borrow,
);

// Return a book
router.patch(
  "/:id/return",
  authenticate,
  authorize("member"),
  validateLoanId,
  returnLoan,
);

// my loan
router.get(
    "/my-loans",
    authenticate,
    authorize("member"),
    myLoans
);


// get all loans
router.get(
    "/",
    authenticate,
    authorize("librarian"),
    requireActive,
    allLoans
);
module.exports = router;
