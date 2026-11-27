const {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook
} = require("../services/bookservices");

// add book
const addBook = async (req, res) => {
  try {
    const book = await createBook(req.body);

    return res.status(201).json({
      success: true,
      message: "Book created successfully",
      data: book,
    });
  } catch (error) {
    if (
      error.message === "Book with this ISBN already exists" ||
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "Book with this ISBN already exists",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

//get books
const getBooks = async (req, res) => {
    try {

        const {
            search = "",
            category = "",
            available = "",
            page = "1",
            limit = "10"
        } = req.query;

        if (
            typeof search !== "string" ||
            search.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid search parameter"
            });
        }

        if (
            typeof category !== "string" ||
            category.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category parameter"
            });
        }

        if (!["", "true", "false"].includes(available)) {
            return res.status(400).json({
                success: false,
                message: "Invalid availability parameter"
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
                message: "Page and limit must be positive integers"
            });
        }

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isSafeInteger(pageNumber) ||
            pageNumber > 100000 ||
            !Number.isSafeInteger(limitNumber) ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Page or limit exceeds allowed range"
            });
        }

        const result = await getAllBooks({
            search,
            category,
            available,
            page: pageNumber,
            limit: limitNumber
        });

        return res.status(200).json({
            success: true,
            message: "Books retrieved successfully",
            count: result.books.length,
            pagination: {
                totalBooks: result.totalBooks,
                totalPages: result.totalPages,
                currentPage: result.currentPage,
                limit: result.limit
            },
            data: result.books
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

//get books by id
const getBook = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await getBookById(id);

    return res.status(200).json({
      success: true,
      message: "Book retrieved successfully",
      data: book,
    });
  } catch (error) {
    if (error.message === "Book not found") {
      return res.status(404).json({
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

//edit book details
const editBook = async (req, res) => {
    try {

        const { id } = req.params;

        const book = await updateBook(id, req.body);

        return res.status(200).json({
            success: true,
            message: "Book updated successfully",
            data: book
        });

    } catch (error) {

        if (error.message === "Book not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message === "Book with this ISBN already exists" ||
            error.code === 11000
        ) {
            return res.status(409).json({
                success: false,
                message: "Book with this ISBN already exists"
            });
        }

        if (
            error.message === "Total copies cannot be less than borrowed copies" ||
            error.message === "Book inventory changed. Please try again"
        ) {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

//delete book
const removeBook = async (req, res) => {
    try {

        const { id } = req.params;

        const book = await deleteBook(id);

        return res.status(200).json({
            success: true,
            message: "Book deleted successfully",
            data: book
        });

    } catch (error) {

        if (error.message === "Book not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message === "Cannot delete book with outstanding loans" ||
            error.message === "Book status or inventory changed. Please try again"
        ) {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
module.exports = {
  addBook,
  getBooks,
  getBook,
  editBook,
  removeBook
};
