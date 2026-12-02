const shelfModel = require("../models/shelfModel");

// Create a new shelf.
async function createShelf(req, res) {

    try {
        // Get shelf details from the request body.
        const { name, description, isPublic } = req.body;

        // Get the authenticated user's ID.
        const userId = req.user.id;

        // Check whether the shelf name is provided.
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Shelf name is required."
            });
        }

        // Validate the shelf name length.
        if (name.trim().length > 100) {
            return res.status(400).json({
                message: "Shelf name cannot exceed 100 characters."
            });
        }

        // Validate the public/private setting.
        if (
            isPublic !== undefined &&
            typeof isPublic !== "boolean" &&
            isPublic !== 0 &&
            isPublic !== 1
        ) {
            return res.status(400).json({
                message: "Invalid shelf visibility setting."
            });
        }

        // Create the shelf in the database.
        const shelfId = await shelfModel.createShelf(
            userId,
            name.trim(),
            description || null,
            isPublic === undefined ? 1 : Number(isPublic)
        );

        // Send the created shelf ID.
        return res.status(201).json({
            message: "Shelf created successfully!",
            shelfId
        });

    } catch (error) {
        console.error("Create shelf error:", error);

        return res.status(500).json({
            message: "An error occurred while creating the shelf."
        });
    }
}


// Get all shelves belonging to the authenticated user.
async function getShelves(req, res) {

    try {
        // Get the authenticated user's ID.
        const userId = req.user.id;

        // Retrieve the user's shelves from the database.
        const shelves = await shelfModel.getUserShelves(userId);

        // Return the shelves.
        return res.status(200).json({
            message: "Shelves retrieved successfully!",
            shelves
        });

    } catch (error) {
        console.error("Get shelves error:", error);

        return res.status(500).json({
            message: "An error occurred while retrieving shelves."
        });
    }
}


// Update an existing shelf.
async function updateShelf(req, res) {

    try {
        // Get the shelf ID from the URL.
        const shelfId = req.params.shelfId;

        // Get updated shelf details from the request body.
        const { name, description, isPublic } = req.body;

        // Get the authenticated user's ID.
        const userId = req.user.id;

        // Check whether the shelf name is provided.
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Shelf name is required."
            });
        }

        // Validate the shelf name length.
        if (name.trim().length > 100) {
            return res.status(400).json({
                message: "Shelf name cannot exceed 100 characters."
            });
        }

        // Validate the public/private setting.
        if (
            isPublic !== undefined &&
            typeof isPublic !== "boolean" &&
            isPublic !== 0 &&
            isPublic !== 1
        ) {
            return res.status(400).json({
                message: "Invalid shelf visibility setting."
            });
        }

        // Update the shelf in the database.
        const affectedRows = await shelfModel.updateShelf(
            userId,
            shelfId,
            name.trim(),
            description || null,
            isPublic === undefined ? 1 : Number(isPublic)
        );

        // Check whether the shelf exists and belongs to the user.
        if (affectedRows === 0) {
            return res.status(404).json({
                message: "Shelf not found."
            });
        }

        // Return a success response.
        return res.status(200).json({
            message: "Shelf updated successfully!"
        });

    } catch (error) {
        console.error("Update shelf error:", error);

        return res.status(500).json({
            message: "An error occurred while updating the shelf."
        });
    }
}


// Delete a shelf.
async function deleteShelf(req, res) {

    try {
        // Get the shelf ID from the URL.
        const shelfId = req.params.shelfId;

        // Get the authenticated user's ID.
        const userId = req.user.id;

        // Delete the shelf from the database.
        const affectedRows = await shelfModel.deleteShelf(
            userId,
            shelfId
        );

        // Check whether the shelf exists and belongs to the user.
        if (affectedRows === 0) {
            return res.status(404).json({
                message: "Shelf not found."
            });
        }

        // Return a success response.
        return res.status(200).json({
            message: "Shelf deleted successfully!"
        });

    } catch (error) {
        console.error("Delete shelf error:", error);

        return res.status(500).json({
            message: "An error occurred while deleting the shelf."
        });
    }
}


// Add a book to a shelf.
async function addBook(req, res) {

    try {
        // Get the shelf ID from the URL.
        const shelfId = Number(req.params.shelfId);

        // Get the book ID from the request body.
        const { bookId } = req.body;

        // Get the authenticated user's ID.
        const userId = req.user.id;

        // Validate the shelf ID.
        if (!Number.isInteger(shelfId) || shelfId <= 0) {
            return res.status(400).json({
                message: "Invalid shelf ID."
            });
        }

        // Validate the book ID.
        if (!Number.isInteger(bookId) || bookId <= 0) {
            return res.status(400).json({
                message: "A valid book ID is required."
            });
        }

        // Add the book to the shelf.
        const result = await shelfModel.addBookToShelf(
            userId,
            shelfId,
            bookId
        );

        // Check whether the shelf exists and belongs to the user.
        if (result === "SHELF_NOT_FOUND") {
            return res.status(404).json({
                message: "Shelf not found."
            });
        }

        // Check whether the book belongs to the user's library.
        if (result === "BOOK_NOT_FOUND") {
            return res.status(404).json({
                message: "Book not found in your library."
            });
        }

        // Return a success response.
        return res.status(201).json({
            message: "Book added to shelf successfully!"
        });

    } catch (error) {

        // Handle duplicate book entries.
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This book is already in the shelf."
            });
        }

        console.error("Add book to shelf error:", error);

        return res.status(500).json({
            message: "An error occurred while adding the book."
        });
    }
}

// Get all books inside a specific shelf.
async function getShelfBooks(req, res) {

    try {

        // Get the user ID and shelf ID.
        const userId = req.user.id;
        const shelfId = Number(req.params.shelfId);

        // Validate the shelf ID.
        if (!Number.isInteger(shelfId) || shelfId <= 0) {
            return res.status(400).json({
                message: "Invalid shelf ID."
            });
        }

        // Retrieve the shelf books.
        const books = await shelfModel.getShelfBooks(userId, shelfId);

        // Check whether the shelf exists and belongs to the user.
        if (books === null) {
            return res.status(404).json({
                message: "Shelf not found."
            });
        }

        // Return the books.
        res.status(200).json({
            message: "Shelf books retrieved successfully!",
            books
        });

    } catch (error) {

        console.error("Get shelf books error:", error);

        res.status(500).json({
            message: "Server error while retrieving shelf books."
        });
    }
}

// Get all public shelves from the community.
async function getCommunityShelves(req, res) {

    try {
         
        // Get the current user's ID if authenticated.
        const userId = req.user ? req.user.id : null;

        // Retrieve public shelves.
        const shelves = await shelfModel.getPublicShelves(userId);

        // Return the community shelves.
        res.status(200).json({
            message: "Community shelves retrieved successfully!",
            shelves
        });

    } catch (error) {

        console.error("Get community shelves error:", error);

        res.status(500).json({
            message: "Server error while retrieving community shelves."
        });
    }
}

// Remove a book from a specific shelf.
async function removeBook(req, res) {

    try {

        // Get the user ID, shelf ID, and book ID.
        const userId = req.user.id;
        const shelfId = Number(req.params.shelfId);
        const bookId = Number(req.params.bookId);

        // Validate the IDs.
        if (
            !Number.isInteger(shelfId) || shelfId <= 0 ||
            !Number.isInteger(bookId) || bookId <= 0
        ) {
            return res.status(400).json({
                message: "Invalid shelf ID or book ID."
            });
        }

        // Remove the book from the shelf.
        const result = await shelfModel.removeBookFromShelf(
            userId,
            shelfId,
            bookId
        );

        // Check whether the shelf exists.
        if (result === "SHELF_NOT_FOUND") {
            return res.status(404).json({
                message: "Shelf not found."
            });
        }

        // Check whether the book was in the shelf.
        if (result === 0) {
            return res.status(404).json({
                message: "Book not found in this shelf."
            });
        }

        // Return a success response.
        res.status(200).json({
            message: "Book removed from shelf successfully!"
        });

    } catch (error) {

        console.error("Remove book from shelf error:", error);

        res.status(500).json({
            message: "Server error while removing book from shelf."
        });
    }
}

// Like a shelf
async function likeShelf(req, res) {

    try {

        // Get user ID and shelf ID
        const userId = req.user.id;
        const shelfId = req.params.shelfId;

        // Save the like
        await shelfModel.likeShelf(userId, shelfId);

        res.status(201).json({
            message: "Shelf liked successfully!"
        });

    } catch (error) {

        // Handle known errors
        if (error.message === "SHELF_NOT_FOUND") {
            return res.status(404).json({
                message: "Shelf not found."
            });
        }

        if (error.message === "SHELF_NOT_PUBLIC") {
            return res.status(403).json({
                message: "You can only like public shelves."
            });
        }

        if (error.message === "CANNOT_LIKE_OWN_SHELF") {
            return res.status(403).json({
                message: "You cannot like your own shelf."
            });
        }

        if (error.message === "ALREADY_LIKED") {
            return res.status(409).json({
                message: "You have already liked this shelf."
            });
        }

        console.error("Like shelf error:", error);

        res.status(500).json({
            message: "An error occurred while liking the shelf."
        });
    }
}

// Unlike a shelf
async function unlikeShelf(req, res) {

    try {

        // Get user ID and shelf ID
        const userId = req.user.id;
        const shelfId = req.params.shelfId;

        // Remove the like
        await shelfModel.unlikeShelf(userId, shelfId);

        res.status(200).json({
            message: "Shelf unliked successfully!"
        });

    } catch (error) {

        // Handle missing like
        if (error.message === "LIKE_NOT_FOUND") {
            return res.status(404).json({
                message: "Like not found."
            });
        }

        console.error("Unlike shelf error:", error);

        res.status(500).json({
            message: "An error occurred while unliking the shelf."
        });
    }
}

// Get shelf like information
async function getShelfLikes(req, res) {

    try {

        // Get user ID and shelf ID
        const userId = req.user.id;
        const shelfId = req.params.shelfId;

        // Get like information
        const likes = await shelfModel.getShelfLikes(userId, shelfId);

        res.status(200).json({
            message: "Shelf likes retrieved successfully!",
            likes
        });

    } catch (error) {

        // Handle missing shelf
        if (error.message === "SHELF_NOT_FOUND") {
            return res.status(404).json({
                message: "Public shelf not found."
            });
        }

        console.error("Get shelf likes error:", error);

        res.status(500).json({
            message: "An error occurred while retrieving shelf likes."
        });
    }
}


// Export controller functions.
module.exports = {
    createShelf,
    getShelves,
    updateShelf,
    deleteShelf,
    addBook,
    getShelfBooks,
    getCommunityShelves,
    removeBook,
    likeShelf,
    unlikeShelf,
    getShelfLikes
};