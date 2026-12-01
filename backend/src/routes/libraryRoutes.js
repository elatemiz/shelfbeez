
const express = require("express");
const router = express.Router();

// Import the library controller
const libraryController = require("../controllers/libraryController");

// Import the authentication middleware
const authenticateToken = require("../middleware/authMiddleware");

// Protect the route and handle book creation
router.post(
    "/",
    authenticateToken,
    libraryController.addBook
);

// Get the logged-in user's activities
router.get(
    "/activities",
    authenticateToken,
    libraryController.getActivities
);

// Update an existing book in the library
router.put(
    "/:openLibraryKey",
    authenticateToken,
    libraryController.updateBook
);

// Delete a book from the library
router.delete(
    "/:openLibraryKey",
    authenticateToken,
    libraryController.deleteBook
);

// Get all books in the user's library
router.get(
    "/",
    authenticateToken,
    libraryController.getBooks
);



// Export the router
module.exports = router;
