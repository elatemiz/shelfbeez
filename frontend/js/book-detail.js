
const params = new URLSearchParams(window.location.search); //getting the browser's current URL

const bookId = params.get("id"); //extracting only the ID value

console.log("Book ID:", bookId);

//HTML elements

const bookCover = document.querySelector("#book-cover");
const bookTitle = document.querySelector("#book-title");
const bookAuthor = document.querySelector("#book-author");
const bookDescription = document.querySelector("#book-description");
const bookStatus = document.querySelector("#book-status");
const bookRating = document.querySelector("#book-rating");
const saveBookBtn = document.querySelector("#save-book-btn");
const customShelfSelect = document.querySelector("#custom-shelf-select");

let bookToSave = null;
let existingBook = null;

const isBookAlreadySaved = Boolean(existingBook);

//get author name

async function getAuthorName(authorKey){

    const response = await fetch(
        `https://openlibrary.org${authorKey}.json`
    );

    const authorData = await response.json();

    return authorData.name;
}

const storedUser = localStorage.getItem("user"); //get user from localStorage

let user = null;

if (storedUser){

    user = JSON.parse(storedUser);
}


saveBookBtn.addEventListener("click", async function() {

    // Get the selected book status and rating
    const selectedStatus = bookStatus.value;
    const selectedRating = Number(bookRating.value);

    // Get the authentication token
    const token = localStorage.getItem("token");

    // Redirect unauthenticated users to login
    if (!token) {
        alert("Please log in to save books.");
        window.location.href = "login.html";
        return;
    }

    // Get the selected custom shelf ID
    const selectedShelfId = customShelfSelect.value;

    // Check whether the book is already in the library
    const wasAlreadySaved = Boolean(existingBook);

    try {

        let response;
        let bookId;

        // Update an existing library book
        if (existingBook) {

            bookId = existingBook.id;

            response = await fetch(
                `http://localhost:3000/api/library/${encodeURIComponent(bookToSave.id)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status: selectedStatus,
                        rating: selectedRating
                    })
                }
            );

        } else {

            // Add a new book to the user's library
            response = await fetch(
                "http://localhost:3000/api/library",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        book: {
                            id: bookToSave.id,
                            title: bookToSave.title,
                            author: bookToSave.author,
                            coverUrl: bookToSave.cover
                                ? `https://covers.openlibrary.org/b/id/${bookToSave.cover}-M.jpg`
                                : null
                        },
                        status: selectedStatus,
                        rating: selectedRating
                    })
                }
            );

        }

        // Read the library response
        const data = await response.json();

        // Handle library errors
        if (!response.ok) {
            alert(data.message || "Could not save the book.");
            return;
        }

        // Get the database book ID
        if (!existingBook) {
            bookId = data.bookId;
        }

        // Update the local book information
        existingBook = {
            ...bookToSave,
            id: bookId,
            status: selectedStatus,
            rating: selectedRating
        };

        bookToSave.status = selectedStatus;
        bookToSave.rating = selectedRating;

        // Add the book to the selected custom shelf
        if (selectedShelfId) {

            const shelfResponse = await fetch(
                `http://localhost:3000/api/shelves/${selectedShelfId}/books`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        bookId: bookId
                    })
                }
            );

            const shelfData = await shelfResponse.json();

            // Handle custom shelf errors
            if (!shelfResponse.ok) {

                if (shelfResponse.status === 409) {
                    alert(
                        "Your library was saved, but this book is already in the selected shelf."
                    );
                } else {
                    alert(
                        `Your library was saved, but the book could not be added to the shelf: ${shelfData.message}`
                    );
                }

                return;
            }
        }

        // Show the success message
        if (wasAlreadySaved) {
            alert("Your bookshelf has been updated!");
        } else {
            alert("Book added to your library!");
        }

        if (selectedShelfId) {
            alert("Book added to your custom shelf!");
        }

    } catch (error) {

        console.error("Error saving book:", error);
        alert("Something went wrong. Please try again.");

    }

});

   
//get book details
async function getBookDetails() {

    // Fetch book details from Open Library
    const response = await fetch(
        `https://openlibrary.org${bookId}.json`
    );

    const bookData = await response.json();

    // Create a book object from Open Library data
    bookToSave = {
        id: bookData.key,
        title: bookData.title,
        author: "Unknown Author",
        cover: bookData.covers ? bookData.covers[0] : null,
        status: "want-to-read",
        rating: 0
    };

    console.log("Book To Save:", bookToSave);

    // Get the user's library from the backend
    const token = localStorage.getItem("token");

    if (token) {
        try {
            const libraryResponse = await fetch(
                "http://localhost:3000/api/library",
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const libraryData = await libraryResponse.json();

            if (libraryResponse.ok) {

                // Check whether the book exists in the user's library
                existingBook = libraryData.books.find(function(book) {
                    return book.openlibrary_key === bookToSave.id;
                });

            } else {
                console.error("Unable to retrieve library:", libraryData.message);
            }

        } catch (error) {
            console.error("Library loading error:", error);
        }
    }

    // Load saved values or use default values
    if (existingBook) {
        bookToSave.status = existingBook.status;
        bookToSave.rating = existingBook.rating ?? 0;

        bookStatus.value = existingBook.status;
        bookRating.value = existingBook.rating ?? 0;

        console.log("Existing book found:", existingBook);

    } else {
        bookToSave.status = "want-to-read";
        bookToSave.rating = 0;

        bookStatus.value = "want-to-read";
        bookRating.value = 0;

        console.log("This book is not in the library yet.");
    }

    // Display the book title
    bookTitle.textContent = bookData.title;

    // Get the author name
    if (bookData.authors && bookData.authors.length > 0) {

        const authorKey = bookData.authors[0].author.key;
        const authorName = await getAuthorName(authorKey);

        bookAuthor.textContent = authorName;
        bookToSave.author = authorName;

    } else {
        bookAuthor.textContent = "Unknown Author";
    }

    // Display the book description
    if (bookData.description) {

        let description = bookData.description;

        if (typeof description === "object") {
            description = description.value;
        }

        const pdfIndex = description.indexOf("[**PDF**]");

        if (pdfIndex !== -1) {
            description = description.substring(0, pdfIndex);
        }

        bookDescription.textContent = description.trim();

    } else {
        bookDescription.textContent = "No description available";
    }

    // Display the book cover
    if (bookData.covers && bookData.covers.length > 0) {

        console.log("Cover ID:", bookData.covers[0]);

        const coverUrl =
            `https://covers.openlibrary.org/b/id/${bookData.covers[0]}-L.jpg`;

        console.log("Cover URL:", coverUrl);

        bookCover.src = coverUrl;
    }

    console.log("Book details:", bookData);
}

// Load the user's custom shelves
async function loadCustomShelves() {
    const token = localStorage.getItem("token");

    if (!token) {
        customShelfSelect.disabled = true;
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:3000/api/shelves",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load shelves.");
        }

        data.shelves.forEach(function(shelf) {
            const option = document.createElement("option");

            option.value = shelf.id;
            option.textContent = shelf.name;

            customShelfSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading custom shelves:", error);
    }
}

getBookDetails();
loadCustomShelves();
