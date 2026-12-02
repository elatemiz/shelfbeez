const express = require("express");
const router = express.Router();

const optionalAuth = require("../middleware/optionalAuth");

// Import the shelf controller.
const shelfController = require("../controllers/shelfController");

// Import authentication middleware.
const authenticateToken = require("../middleware/authMiddleware");

// Create a new shelf.
router.post(
    "/",
    authenticateToken,
    shelfController.createShelf
);

// Get all shelves belonging to the authenticated user.
router.get(
    "/",
    authenticateToken,
    shelfController.getShelves
);

// Get all public shelves from the community.
router.get(
    "/community",
    optionalAuth,
    shelfController.getCommunityShelves
);


// Update a shelf.
router.put(
    "/:shelfId",
    authenticateToken,
    shelfController.updateShelf
);

// Delete a shelf.
router.delete(
    "/:shelfId",
    authenticateToken,
    shelfController.deleteShelf
);

// Like a shelf
router.post(
    "/:shelfId/like",
    authenticateToken,
    shelfController.likeShelf
);

// Unlike a shelf
router.delete(
    "/:shelfId/like",
    authenticateToken,
    shelfController.unlikeShelf
);

// Get shelf like information
router.get(
    "/:shelfId/likes",
    authenticateToken,
    shelfController.getShelfLikes
);

//Add a book to a shelf.
router.post(
    "/:shelfId/books",
    authenticateToken,
    shelfController.addBook
);

// Get all books inside a specific shelf.
router.get(
    "/:shelfId/books",
    authenticateToken,
    shelfController.getShelfBooks
);


// Remove a book from a specific shelf.
router.delete(
    "/:shelfId/books/:bookId",
    authenticateToken,
    shelfController.removeBook
);
// Export the router.
module.exports = router;

