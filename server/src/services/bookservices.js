const Book = require("../models/bookmodels");


//Logic for create Book

const createBook = async (bookData) => {
  const { title, author, isbn, category, totalCopies } = bookData;

  const normalizedISBN = isbn.replace(/[\s-]/g, "").toUpperCase();

  const existingBook = await Book.findOne({
    isbn: normalizedISBN,
  });

  if (existingBook) {
    throw new Error("Book with this ISBN already exists");
  }

  const book = await Book.create({
    title: title.trim(),
    author: author.trim(),
    isbn: normalizedISBN,
    category: category.trim(),
    totalCopies,
    availableCopies: totalCopies,
    isDeleted: false,
  });

  return book;
};


// Logic for get All Books and by search , page
const getAllBooks = async ({
    search = "",
    category = "",
    available = "",
    page = 1,
    limit = 10
} = {}) => {

    const filter = {
        isDeleted: false
    };

    if (search.trim()) {

        const escapedSearch = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.$or = [
            {
                title: {
                    $regex: escapedSearch,
                    $options: "i"
                }
            },
            {
                author: {
                    $regex: escapedSearch,
                    $options: "i"
                }
            },
            {
                isbn: {
                    $regex: escapedSearch,
                    $options: "i"
                }
            }
        ];
    }

    if (category.trim()) {

        const escapedCategory = category.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.category = {
            $regex: `^${escapedCategory}$`,
            $options: "i"
        };
    }

    if (available === "true") {
        filter.availableCopies = { $gt: 0 };
    }

    if (available === "false") {
        filter.availableCopies = { $eq: 0 };
    }

    const skip = (page - 1) * limit;

    const totalBooks = await Book.countDocuments(filter);

    const books = await Book.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit);

    const totalPages = Math.ceil(totalBooks / limit);

    return {
        books,
        totalBooks,
        totalPages,
        currentPage: page,
        limit
    };
};


// logic for get book by id
const getBookById = async (id) => {

    const book = await Book.findOne({
        _id: id,
        isDeleted: false
    });

    if (!book) {
        throw new Error("Book not found");
    }

    return book;
};


// update book
const updateBook = async (id, bookData) => {

    const book = await Book.findOne({
        _id: id,
        isDeleted: false
    });

    if (!book) {
        throw new Error("Book not found");
    }

    const {
        title,
        author,
        isbn,
        category,
        totalCopies
    } = bookData;

    const updates = {};

    if (title !== undefined) {
        updates.title = title.trim();
    }

    if (author !== undefined) {
        updates.author = author.trim();
    }

    if (category !== undefined) {
        updates.category = category.trim();
    }

    if (isbn !== undefined) {

        const normalizedISBN = isbn
            .replace(/[\s-]/g, "")
            .toUpperCase();

        const existingBook = await Book.findOne({
            isbn: normalizedISBN,
            _id: { $ne: id }
        });

        if (existingBook) {
            throw new Error("Book with this ISBN already exists");
        }

        updates.isbn = normalizedISBN;
    }

    if (totalCopies !== undefined) {

        const borrowedCopies =
            book.totalCopies - book.availableCopies;

        if (totalCopies < borrowedCopies) {
            throw new Error(
                "Total copies cannot be less than borrowed copies"
            );
        }

        updates.totalCopies = totalCopies;

        updates.availableCopies =
            totalCopies - borrowedCopies;
    }

    const updatedBook = await Book.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
            totalCopies: book.totalCopies,
            availableCopies: book.availableCopies
        },
        {
            $set: updates
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!updatedBook) {
        throw new Error(
            "Book inventory changed. Please try again"
        );
    }

    return updatedBook;
};


// delete book by id
const deleteBook = async (id) => {

    const book = await Book.findOne({
        _id: id,
        isDeleted: false
    });

    if (!book) {
        throw new Error("Book not found");
    }

    const borrowedCopies =
        book.totalCopies - book.availableCopies;

    if (borrowedCopies > 0) {
        throw new Error(
            "Cannot delete book with outstanding loans"
        );
    }

    const deletedBook = await Book.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
            $expr: {
                $eq: ["$totalCopies", "$availableCopies"]
            }
        },
        {
            $set: {
                isDeleted: true
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!deletedBook) {
        throw new Error(
            "Book status or inventory changed. Please try again"
        );
    }

    return deletedBook;
};




module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook ,
  deleteBook
};
