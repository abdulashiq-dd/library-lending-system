
const mongoose = require("mongoose");


const validateCreateBook = (req, res, next) => {
  const { title, author, isbn, category, totalCopies } = req.body || {};

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Book title is required",
    });
  }

  if (typeof author !== "string" || !author.trim()) {
    return res.status(400).json({
      success: false,
      message: "Author name is required",
    });
  }

  if (typeof isbn !== "string" || !isValidISBN(isbn)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ISBN",
    });
  }

  if (typeof category !== "string" || !category.trim()) {
    return res.status(400).json({
      success: false,
      message: "Category is required",
    });
  }

  if (!Number.isInteger(totalCopies) || totalCopies < 0) {
    return res.status(400).json({
      success: false,
      message: "Total copies must be a non-negative integer",
    });
  }

  next();
};

const isValidISBN = (isbn) => {
  const normalizedISBN = isbn.replace(/[\s-]/g, "").toUpperCase();

  if (/^\d{9}[\dX]$/.test(normalizedISBN)) {
    let sum = 0;

    for (let i = 0; i < 10; i++) {
      const digit = normalizedISBN[i] === "X" ? 10 : Number(normalizedISBN[i]);

      sum += digit * (10 - i);
    }

    return sum % 11 === 0;
  }

  if (/^97[89]\d{10}$/.test(normalizedISBN)) {
    let sum = 0;

    for (let i = 0; i < 13; i++) {
      const digit = Number(normalizedISBN[i]);

      sum += digit * (i % 2 === 0 ? 1 : 3);
    }

    return sum % 10 === 0;
  }

  return false;
};



const validateBookId = (req, res, next) => {

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid book ID"
        });
    }

    next();
};


const validateUpdateBook = (req, res, next) => {

    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body"
        });
    }

    const allowedFields = [
        "title",
        "author",
        "isbn",
        "category",
        "totalCopies"
    ];

    const requestedFields = Object.keys(body);

    if (requestedFields.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one field is required for update"
        });
    }

    const invalidFields = requestedFields.filter(
        (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid update fields",
            fields: invalidFields
        });
    }

    const {
        title,
        author,
        isbn,
        category,
        totalCopies
    } = body;

    if (
        title !== undefined &&
        (typeof title !== "string" || !title.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid book title"
        });
    }

    if (
        author !== undefined &&
        (typeof author !== "string" || !author.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid author name"
        });
    }

    if (
        isbn !== undefined &&
        (typeof isbn !== "string" || !isValidISBN(isbn))
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid ISBN"
        });
    }

    if (
        category !== undefined &&
        (typeof category !== "string" || !category.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid category"
        });
    }

    if (
        totalCopies !== undefined &&
        (!Number.isInteger(totalCopies) || totalCopies < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Total copies must be a non-negative integer"
        });
    }

    next();
};

module.exports = {
  validateCreateBook,
  validateBookId,
  validateUpdateBook
};
