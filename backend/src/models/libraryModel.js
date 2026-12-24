
const db = require("../config/db");

async function addBookWithActivity(userId, book, status, rating) {

    // Get a database connection from the connection pool
    const connection = await db.getConnection();

    try {

        // Start a new transaction
        await connection.beginTransaction();

        // Insert the book or reuse its existing database ID
        const [bookResult] = await connection.query(
            `INSERT INTO books
            (openlibrary_key, title, author, cover_url)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
            [
                book.id,
                book.title,
                book.author || "Unknown Author",
                book.coverUrl || null
            ]
        );

        // Get the book's database ID
        const bookId = bookResult.insertId;

        // Add the book to the user's library
        await connection.query(
            `INSERT INTO user_books
            (user_id, book_id, status, rating)
            VALUES (?, ?, ?, ?)`,
            [userId, bookId, status, rating]
        );

        // Create an activity record
        await connection.query(
            `INSERT INTO activities
            (user_id, book_id, type)
            VALUES (?, ?, ?)`,
            [userId, bookId, "added"]
        );

        // Save all database changes
        await connection.commit();

        return bookId;

    } catch (error) {

        // Undo all changes if an operation fails
        await connection.rollback();

        throw error;

    } finally {

        // Release the connection back to the pool
        connection.release();
    }
}


async function updateBookInLibrary(userId, openLibraryKey, status, rating) {

    // Get a database connection from the connection pool
    const connection = await db.getConnection();

    try {

        // Start a new transaction
        await connection.beginTransaction();

        // Find the book in the user's library
        const [books] = await connection.query(
            `SELECT ub.book_id, ub.status, ub.rating
             FROM user_books ub
             JOIN books b ON ub.book_id = b.id
             WHERE ub.user_id = ? AND b.openlibrary_key = ?
             FOR UPDATE`,
            [userId, openLibraryKey]
        );

        // Check whether the book exists in the user's library
        if (books.length === 0) {
            const error = new Error("Book not found in library.");
            error.code = "BOOK_NOT_FOUND";
            throw error;
        }

        const existingBook = books[0];

        // Update the book's reading status and rating
        await connection.query(
            `UPDATE user_books
             SET status = ?, rating = ?
             WHERE user_id = ? AND book_id = ?`,
            [status, rating, userId, existingBook.book_id]
        );

        // Create an activity if the reading status changed
        if (existingBook.status !== status) {

            await connection.query(
                `INSERT INTO activities (user_id, book_id, type)
                 VALUES (?, ?, ?)`,
                [userId, existingBook.book_id, "status_updated"]
            );
        }

        // Create an activity if the rating changed
        if (existingBook.rating !== rating) {

            await connection.query(
                `INSERT INTO activities (user_id, book_id, type)
                 VALUES (?, ?, ?)`,
                [userId, existingBook.book_id, "rating_updated"]
            );
        }

        // Save all database changes
        await connection.commit();

        return existingBook.book_id;

    } catch (error) {

        // Undo changes if an operation fails
        await connection.rollback();

        throw error;

    } finally {

        // Release the connection back to the pool
        connection.release();
    }
}


async function deleteBookFromLibrary(userId, openLibraryKey) {

    // Get a database connection from the connection pool
    const connection = await db.getConnection();

    try {

        // Start a new transaction
        await connection.beginTransaction();

        // Find the book in the user's library
        const [books] = await connection.query(
            `SELECT ub.book_id
             FROM user_books ub
             JOIN books b ON ub.book_id = b.id
             WHERE ub.user_id = ? AND b.openlibrary_key = ?
             FOR UPDATE`,
            [userId, openLibraryKey]
        );

        // Check whether the book exists
        if (books.length === 0) {
            const error = new Error("Book not found in library.");
            error.code = "BOOK_NOT_FOUND";
            throw error;
        }

        const bookId = books[0].book_id;

        // Create a deletion activity before removing the book
        await connection.query(
            `INSERT INTO activities (user_id, book_id, type)
             VALUES (?, ?, ?)`,
            [userId, bookId, "deleted"]
        );

        // Remove the book from the user's library
        await connection.query(
            `DELETE FROM user_books
             WHERE user_id = ? AND book_id = ?`,
            [userId, bookId]
        );

        // Save all database changes
        await connection.commit();

        return bookId;

    } catch (error) {

        // Undo changes if an operation fails
        await connection.rollback();

        throw error;

    } finally {

        // Release the connection back to the pool
        connection.release();
    }
}


async function getUserBooks(userId) {

    // Get all books belonging to the user
    const [books] = await db.query(
        `SELECT
            b.id,
            b.openlibrary_key,
            b.title,
            b.author,
            b.cover_url,
            ub.status,
            ub.rating,
            ub.added_at
         FROM user_books ub
         JOIN books b ON ub.book_id = b.id
         WHERE ub.user_id = ?  
         ORDER BY ub.added_at DESC`,
        [userId]
    ); 

    // Return the user's books
    return books;
}

//books: Contains the book title, author, and cover image URL. user_books: Contains the user's relationship with the book, their reading status, and their rating.to combine: JOIN
//WHERE ub.user_id = ? : only retrieves the books of the logged-in user.
//ORDER BY ub.added_at DESC: allows us to display the most recently added books at the top


async function getUserActivities(userId) {

    // Get all activities belonging to the user
    const [activities] = await db.query(
        `SELECT
            a.id,
            a.type,
            a.created_at,
            b.title AS book_title,
            b.cover_url AS book_cover
         FROM activities a 
         LEFT JOIN books b ON a.book_id = b.id
         WHERE a.user_id = ?
         ORDER BY a.created_at DESC`,
        [userId]
    );

    // Return the user's activities
    return activities;
}

//activities a: Retrieves activity records
//LEFT JOIN books b: Fetches information about the book associated with the activity
//WHERE a.user_id = ?: Retrieves only the activities of the logged-in user
//ORDER BY a.created_at DESC: Displays the most recent activity at the top


// Export the model function
module.exports = {
    addBookWithActivity,
    updateBookInLibrary,
    deleteBookFromLibrary,
    getUserBooks,
    getUserActivities
};

