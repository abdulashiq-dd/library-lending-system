const express = require("express");

const authenticate = require("../middlewares/authmiddleware");

const authorize = require("../middlewares/rolemiddleware");

const requireActive = require("../middlewares/activemiddleware");

const { validatePromotion } = require("../validators/librarianvalidators");

const { promoteLibrarian } = require("../controllers/librariancontrollers");

const router = express.Router();

router.patch(
  "/promote",
  authenticate,
  authorize("librarian"),
  requireActive,
  validatePromotion,
  promoteLibrarian,
);

module.exports = router;
