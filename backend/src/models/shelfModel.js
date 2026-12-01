const db = require("../config/db");

// Create a new shelf for a user.
async function createShelf(userId, name, description, isPublic) {

    const [result] = await db.query(
        `INSERT INTO shelves (user_id, name, description, is_public)
         VALUES (?, ?, ?, ?)`,
        [userId, name, description, isPublic]
    );

    return result.insertId; //returns id of created shelf
}


// Get all shelves belonging to a user.
async function getUserShelves(userId) {

    const [shelves] = await db.query(
        `SELECT
            id,
            name,
            description,
            is_public,
            created_at
         FROM shelves
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return shelves;
}


 // Update a shelf owned by a user.
 async function updateShelf(userId, shelfId, name, description, isPublic) {

    const [result] = await db.query(
        `UPDATE shelves
         SET name = ?, description = ?, is_public = ?
         WHERE id = ? AND user_id = ?`,
        [name, description, isPublic, shelfId, userId]
    );

    return result.affectedRows;
}

//WHERE id = ? AND user_id = ? -> user can only modify their own shelf


// Delete a shelf owned by a user.
async function deleteShelf(userId, shelfId) {

    const [result] = await db.query(
        `DELETE FROM shelves
         WHERE id = ? AND user_id = ?`,
        [shelfId, userId]
    );

    return result.affectedRows;
}

//The books themselves (books table) are not deleted because shelf_id in the shelf_books defined  ON DELETE CASCADE, deleting a shelf automatically removes the associated book records as well.

// Export shelf model functions.
module.exports = {
    createShelf,
    getUserShelves,
    updateShelf,
    deleteShelf
};
