const libraryModel = require("../models/libraryModel");


async function addBook(req, res) {

    try {

        // Get book information from the request body
        const { book, status, rating } = req.body;

        // Get the logged-in user's ID from the JWT token
        const userId = req.user.id;

        // Check if the required book information exists
        if (!book || !book.id || !book.title) {
            return res.status(400).json({
                message: "Book information is required."
            });
        }

        // Validate the reading status
        const validStatuses = ["want-to-read", "reading", "read"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid reading status."
            });
        }

        // Convert an unrated book's rating to NULL
        const bookRating = rating === 0 ? null : rating;

        // Validate the rating
        if (
            bookRating !== null &&
            (!Number.isInteger(bookRating) ||
            bookRating < 1 ||
            bookRating > 5)
        ) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5."
            });
        }

       // Add the book and activity within one transaction
       const bookId = await libraryModel.addBookWithActivity(
        userId,
        book,
        status,
        bookRating
    );

    // Send a successful response
    return res.status(201).json({
        message: "Book added to your library successfully.",
        bookId: bookId
    });

} catch (error) {

    // Handle duplicate books in the user's library
    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            message: "This book is already in your library."
        });
    }

    // Log unexpected errors
    console.error("Add book error:", error);

    return res.status(500).json({
        message: "An error occurred while adding the book."
    });
  }
}


async function updateBook(req, res) {

    try {

        // Get the Open Library key from the URL parameters
        const { openLibraryKey } = req.params;

        // Get the new status and rating from the request body
        const { status, rating } = req.body;

        // Get the logged-in user's ID from the JWT token
        const userId = req.user.id;

        // Check whether the reading status is valid
        const validStatuses = ["want-to-read", "reading", "read"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid reading status."
            });
        }

        // Convert an unrated book's rating to NULL
        const bookRating =
            rating === 0 || rating === null || rating === undefined
                ? null
                : Number(rating);

        // Validate the rating
        if (
            bookRating !== null &&
            (!Number.isInteger(bookRating) ||
                bookRating < 1 ||
                bookRating > 5)
        ) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5."
            });
        }

        // Update the book in the user's library
        await libraryModel.updateBookInLibrary(
            userId,
            openLibraryKey,
            status,
            bookRating
        );

        // Send a success response
        return res.status(200).json({
            message: "Book updated successfully."
        });

    } catch (error) {

        // Handle a book that does not exist in the user's library
        if (error.code === "BOOK_NOT_FOUND") {
            return res.status(404).json({
                message: error.message
            });
        }

        // Log unexpected errors
        console.error("Update book error:", error);

        return res.status(500).json({
            message: "An error occurred while updating the book."
        });
    }
}


async function deleteBook(req, res) {

    try {

        // Get the Open Library key from the URL parameters
        const { openLibraryKey } = req.params;

        // Get the logged-in user's ID from the JWT token
        const userId = req.user.id;

        // Delete the book from the user's library
        await libraryModel.deleteBookFromLibrary(
            userId,
            openLibraryKey
        );

        // Send a successful response
        return res.status(200).json({
            message: "Book removed from your library successfully."
        });

    } catch (error) {

        // Handle a book that does not exist in the user's library
        if (error.code === "BOOK_NOT_FOUND") {
            return res.status(404).json({
                message: error.message
            });
        }

        // Log unexpected errors
        console.error("Delete book error:", error);

        return res.status(500).json({
            message: "An error occurred while deleting the book."
        });
    }
}


async function getBooks(req, res) {

    try {

        // Get the logged-in user's ID from the JWT token
        const userId = req.user.id;

        // Get all books belonging to the user
        const books = await libraryModel.getUserBooks(userId);

        // Send the books as a JSON response
        return res.status(200).json({
            message: "Books retrieved successfully.",
            books: books
        });

    } catch (error) {

        // Log unexpected errors
        console.error("Get books error:", error);

        return res.status(500).json({
            message: "An error occurred while retrieving books."
        });
    }
}

async function getActivities(req, res) {

    try {

        // Get the logged-in user's ID
        const userId = req.user.id;

        // Retrieve activities from the database
        const activities = await libraryModel.getUserActivities(userId);

        // Return the activities
        res.status(200).json({
            message: "Activities retrieved successfully.",
            activities
        });

    } catch (error) {

        // Handle unexpected errors
        console.error("Get activities error:", error);

        res.status(500).json({
            message: "An error occurred while retrieving activities."
        });
    }
}


// Export the controller function
module.exports = {
    addBook,
    updateBook,
    deleteBook,
    getBooks,
    getActivities
};
