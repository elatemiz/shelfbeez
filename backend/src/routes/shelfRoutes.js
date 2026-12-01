const express = require("express");
const router = express.Router();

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

// Export the router.
module.exports = router;