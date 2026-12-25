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
            s.id,
            s.name,
            s.description,
            s.is_public,
            s.created_at,
            COUNT(sb.book_id) AS bookCount
         FROM shelves s
         LEFT JOIN shelf_books sb
            ON s.id = sb.shelf_id
         WHERE s.user_id = ?
         GROUP BY s.id
         ORDER BY s.created_at DESC`,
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
        ub.status,
        ub.rating,
        sb.added_at
     FROM shelf_books sb
     JOIN books b ON sb.book_id = b.id
     LEFT JOIN user_books ub
        ON ub.book_id = b.id
        AND ub.user_id = ?
     WHERE sb.shelf_id = ?
     ORDER BY sb.added_at DESC`,
    [userId, shelfId] 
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

// Get all public shelves with their books.
async function getPublicShelves(userId) {

    // Retrieve public shelves, owners, and their books.
    const [shelves] = await db.query(
        `SELECT
        s.id AS shelf_id,
        s.name,
        s.description,
        s.created_at,
        u.username,
        u.avatar_url,
CASE
    WHEN ? IS NULL THEN 0
    ELSE EXISTS (
        SELECT 1
        FROM shelf_likes user_like
        WHERE user_like.shelf_id = s.id
        AND user_like.user_id = ?
    )
END AS isLikedByCurrentUser,
        COUNT(DISTINCT sl.id) AS likeCount,
        b.id AS book_id,
        b.title,
        b.author,
        b.cover_url
     FROM shelves s
     JOIN users u ON s.user_id = u.id
     LEFT JOIN shelf_likes sl ON s.id = sl.shelf_id
     LEFT JOIN shelf_books sb ON s.id = sb.shelf_id
     LEFT JOIN books b ON sb.book_id = b.id
     WHERE s.is_public = 1
     GROUP BY
        s.id,
        s.name,
        s.description,
        s.created_at,
        u.username,
        u.avatar_url,
        b.id,
        b.title,
        b.author,
        b.cover_url
     ORDER BY s.created_at DESC`,
     [userId, userId]
    );

    /*JOIN users u ON s.user_id = u.id -> 
    - `user_id` from the `shelves` table
    - `id` from the `users` table
    When these two values ​​match, we can identify the owner of the shelf.*/

    /*LEFT JOIN shelf_books sb ON s.id = sb.shelf_id -> `ON s.id = sb.shelf_id` means that the shelf's ID must match the shelf ID in the junction table */

    /*LEFT JOIN books b ON sb.book_id = b.id 
    ->allows us to retrieve the book's title, author, and cover image*/

// Organize books under their corresponding shelves.
// creating a Map to store shelves by their IDs.
const shelfMap = new Map();

shelves.forEach((row) => {

    // Check whether this shelf already exists in the map.
    if (!shelfMap.has(row.shelf_id)) {

        //If the shelf does not exist yet, create it:

        shelfMap.set(row.shelf_id, {
            id: row.shelf_id,
            name: row.name,
            description: row.description,
            created_at: row.created_at,
            username: row.username,
            avatar_url: row.avatar_url,
            likeCount: Number(row.likeCount),
            isLikedByCurrentUser: Boolean(row.isLikedByCurrentUser),
            bookCount: 0,
            books: []
        });
    }

    // Add the book if the shelf contains one.
    if (row.book_id !== null) {

        const shelf = shelfMap.get(row.shelf_id);

        //add the book information to the books array of the relevant shelf:

        shelf.books.push({
            id: row.book_id,
            title: row.title,
            author: row.author,
            cover_url: row.cover_url
        });

        shelf.bookCount++;
    }
});

// Convert the map values into an array.
return Array.from(shelfMap.values());

}

// Like a public shelf
async function likeShelf(userId, shelfId) {

    // Get shelf information
    const [shelves] = await db.query(
        `SELECT user_id, is_public
         FROM shelves
         WHERE id = ?`,
        [shelfId]
    );

    // Check whether the shelf exists
    if (shelves.length === 0) {
        throw new Error("SHELF_NOT_FOUND");
    }

    const shelf = shelves[0];

    // Check whether the shelf is public
    if (!shelf.is_public) {
        throw new Error("SHELF_NOT_PUBLIC");
    }

    // Prevent users from liking their own shelves
    if (Number(shelf.user_id) === Number(userId)) {
        throw new Error("CANNOT_LIKE_OWN_SHELF");
    }

    // Save the like
    try {
        await db.query(
            `INSERT INTO shelf_likes (user_id, shelf_id)
             VALUES (?, ?)`,
            [userId, shelfId]
        );
    } catch (error) {

        // Prevent duplicate likes
        if (error.code === "ER_DUP_ENTRY") {
            throw new Error("ALREADY_LIKED");
        }

        throw error;
    }
}

// Unlike a shelf
async function unlikeShelf(userId, shelfId) {

    // Delete the user's like
    const [result] = await db.query(
        `DELETE FROM shelf_likes
         WHERE user_id = ? AND shelf_id = ?`,
        [userId, shelfId]
    );

    // Check whether a like was deleted
    if (result.affectedRows === 0) {
        throw new Error("LIKE_NOT_FOUND");
    }
}

// Get shelf like information
async function getShelfLikes(userId, shelfId) {

    // Get shelf and like information
    const [shelves] = await db.query(
        `SELECT
            s.id,
            COUNT(sl.id) AS likeCount,
            EXISTS (
                SELECT 1
                FROM shelf_likes
                WHERE user_id = ?
                AND shelf_id = s.id
            ) AS isLikedByCurrentUser
         FROM shelves s
         LEFT JOIN shelf_likes sl ON s.id = sl.shelf_id
         WHERE s.id = ?
         AND s.is_public = 1
         GROUP BY s.id`,
        [userId, shelfId]
    );

    // Check whether the public shelf exists
    if (shelves.length === 0) {
        throw new Error("SHELF_NOT_FOUND");
    }

    return shelves[0];
}

// Export shelf model functions.
module.exports = {
    createShelf,
    getUserShelves,
    updateShelf,
    deleteShelf,
    addBookToShelf,
    getShelfBooks,
    removeBookFromShelf,
    getPublicShelves,
    likeShelf,
    unlikeShelf,
    getShelfLikes
};
