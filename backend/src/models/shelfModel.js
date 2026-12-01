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


// Add a book to a shelf owned by a user.
async function addBookToShelf(userId, shelfId, bookId) {

    // Check whether the shelf belongs to the user.
    const [shelves] = await db.query(
        `SELECT id
         FROM shelves
         WHERE id = ? AND user_id = ?`,
        [shelfId, userId]
    );

    if (shelves.length === 0) {
        return "SHELF_NOT_FOUND";
    }

    // Check whether the book belongs to the user's library.
    const [books] = await db.query(
        `SELECT ub.book_id
         FROM user_books ub
         WHERE ub.user_id = ? AND ub.book_id = ?`,
        [userId, bookId]
    );

    if (books.length === 0) {
        return "BOOK_NOT_FOUND";
    }

    // Add the book to the shelf.
    const [result] = await db.query(
        `INSERT INTO shelf_books (shelf_id, book_id)
         VALUES (?, ?)`,
        [shelfId, bookId]
    );

    //shelf_books table has a composite primary key (shelf_id, book_id), adding the same book to the same shelf twice is prevented

    return result.affectedRows;
}

// Get all books inside a shelf owned by a user.
async function getShelfBooks(userId, shelfId) {

    // Check whether the shelf belongs to the user.
    const [shelves] = await db.query(
        `SELECT id FROM shelves
         WHERE id = ? AND user_id = ?`,
        [shelfId, userId]
    );

    if (shelves.length === 0) return null;

    // Get all books inside the shelf.
    const [books] = await db.query(
        `SELECT
            b.id,
            b.openlibrary_key,
            b.title,
            b.author,
            b.cover_url,
            sb.added_at
         FROM shelf_books sb
         JOIN books b ON sb.book_id = b.id
         WHERE sb.shelf_id = ?
         ORDER BY sb.added_at DESC`,
        [shelfId]
    );

    return books;
}

// Remove a book from a shelf owned by a user.
async function removeBookFromShelf(userId, shelfId, bookId) {

    // Check whether the shelf belongs to the user.
    const [shelves] = await db.query(
        `SELECT id FROM shelves
         WHERE id = ? AND user_id = ?`,
        [shelfId, userId]
    );

    if (shelves.length === 0) return "SHELF_NOT_FOUND";

    // Remove the book from the shelf.
    const [result] = await db.query(
        `DELETE FROM shelf_books
         WHERE shelf_id = ? AND book_id = ?`,
        [shelfId, bookId]
    );

    return result.affectedRows;
}


// Export shelf model functions.
module.exports = {
    createShelf,
    getUserShelves,
    updateShelf,
    deleteShelf,
    addBookToShelf,
    getShelfBooks,
    removeBookFromShelf
};
