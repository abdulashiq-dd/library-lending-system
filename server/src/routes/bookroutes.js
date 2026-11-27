const express = require("express");

const authenticate = require("../middlewares/authmiddleware");
const authorize = require("../middlewares/rolemiddleware");
const requireActive = require("../middlewares/activemiddleware");

const { validateCreateBook ,validateBookId,validateUpdateBook} = require("../validators/bookvalidators");
const { addBook, getBooks ,getBook , editBook ,removeBook} = require("../controllers/bookcontrollers");

const router = express.Router();

router.post(
    "/",
    authenticate,
    authorize("librarian"),
    requireActive,
    validateCreateBook,
    addBook
);



router.get(
    "/",
    authenticate,
    authorize("member", "librarian"),
    getBooks
);


router.get(
    "/:id",
    authenticate,
    authorize("member", "librarian"),
    validateBookId,
    getBook
);


// Update book
router.patch(
    "/:id",
    authenticate,
    authorize("librarian"),
    requireActive,
    validateBookId,
    validateUpdateBook,
    editBook
);


// Soft delete book
router.delete(
    "/:id",
    authenticate,
    authorize("librarian"),
    requireActive,
    validateBookId,
    removeBook
);
module.exports = router;