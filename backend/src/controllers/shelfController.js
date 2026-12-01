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


// Export controller functions.
module.exports = {
    createShelf,
    getShelves,
    updateShelf,
    deleteShelf
};