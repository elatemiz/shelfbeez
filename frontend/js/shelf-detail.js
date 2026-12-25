// Book detail modal elements
const addBookModal = document.querySelector("#add-book-modal");
const addBookForm = document.querySelector("#add-book-form");

const statusInput = document.querySelector("#book-status");
const ratingInput = document.querySelector("#book-rating");
const customShelfSelect = document.querySelector("#custom-shelf-select");

const closeBookModalButton = document.querySelector("#close-book-modal");

const deleteBookButton = document.querySelector("#delete-book-btn");
const deleteDialog = document.querySelector("#delete-dialog");
const cancelDeleteButton = document.querySelector("#cancel-delete");
const confirmDeleteButton = document.querySelector("#confirm-delete");

const editBookInfo = document.querySelector("#edit-book-info");
const editBookCover = document.querySelector("#edit-book-cover");
const editBookTitle = document.querySelector("#edit-book-title");
const editBookAuthor = document.querySelector("#edit-book-author");

let editingBook = null;




// Get the shelf ID from the URL
const urlParams = new URLSearchParams(window.location.search);
const shelfId = Number(urlParams.get("id"));

// Check if the shelf ID is valid
if (!Number.isInteger(shelfId) || shelfId <= 0) {
    document.getElementById("shelf-detail-title").textContent = "Invalid shelf";
} else {
    loadShelfDetails();
}


// Load the selected shelf details
async function loadShelfDetails() {

    try {

        const token = localStorage.getItem("token");

        // Fetch the user's shelves
        const shelvesResponse = await fetch(
            "http://localhost:3000/api/shelves",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const shelvesData = await shelvesResponse.json();

        if (!shelvesResponse.ok) {
            throw new Error(shelvesData.message || "Could not load shelves.");
        }

        // Find the selected shelf
        const shelf = shelvesData.shelves.find(function(item) {
            return item.id === shelfId;
        });

        if (!shelf) {
            document.getElementById("shelf-detail-title").textContent = "Shelf not found";
            return;
        }

        // Display shelf information
        document.getElementById("shelf-detail-title").textContent = shelf.name;

        document.getElementById("shelf-detail-description").textContent =
            shelf.description || "No description available.";

        document.getElementById("shelf-detail-visibility").textContent =
            Number(shelf.is_public) === 1 ? "Public" : "Private";

        document.getElementById("shelf-detail-book-count").textContent =
            `${shelf.bookCount} books`;

        // Load the books in this shelf
        loadShelfBooks();

    } catch (error) {
        console.error("Error loading shelf details:", error);
        document.getElementById("shelf-detail-title").textContent = "Could not load shelf";
    }
}


// Load books belonging to the selected shelf
async function loadShelfBooks() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:3000/api/shelves/${shelfId}/books`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load shelf books.");
        }

        renderShelfBooks(data.books);

        // Update the shelf book count.
        const shelfBookCount = document.querySelector("#shelf-detail-book-count");

        if (shelfBookCount) {
        shelfBookCount.textContent = `${data.books.length} books`;
        }

    } catch (error) {
        console.error("Error loading shelf books:", error);
    }
}

// Render books inside the custom shelf.
function renderShelfBooks(books) {

    const shelfRows = document.querySelectorAll(
        ".shelf-detail-page .profile-bookshelf .shelf-row"
    );

    // Clear existing books.
    shelfRows.forEach(row => {
        row.querySelector(".books").innerHTML = "";
    });

    // Handle empty shelves.
    if (books.length === 0) {
        const shelfWrapper = document.querySelector(
            ".profile-bookshelf-wrapper"
        );

        shelfWrapper.innerHTML = `
            <p class="empty-shelves-message">
                This shelf is empty. Add some books to get started!
            </p>
        `;

        return;
    }

    books.forEach(function(book, index) {

        const rowIndex = Math.floor(index / 12);

        if (rowIndex >= shelfRows.length) return;

        const booksContainer = shelfRows[rowIndex].querySelector(".books");

        const bookElement = document.createElement("div");
        bookElement.classList.add("book");

        const coverImage = document.createElement("img");
        coverImage.classList.add("book-cover");
        coverImage.src = book.cover_url || "assets/images/cover_placeholder.jpg";
        coverImage.alt = book.title;
        coverImage.loading = "lazy";

        coverImage.onerror = function() {
            this.src = "assets/images/cover_placeholder.jpg";
        };

        const bookSpine = document.createElement("div");
        bookSpine.classList.add("book-spine");

        bookElement.appendChild(bookSpine);
        bookElement.appendChild(coverImage);

        // Open the book detail modal.
        bookElement.addEventListener("click", function() {
            openBookModal(book);
        });

        booksContainer.appendChild(bookElement);
    });
}

// Load the user's custom shelves.
async function loadCustomShelves() {

    const token = localStorage.getItem("token");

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
            throw new Error(data.message);
        }

        // Keep the Main Shelf option.
        customShelfSelect.innerHTML = `
            <option value="">Main Shelf</option>
        `;

        // Add custom shelves to the dropdown.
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

// Open the book detail modal.
async function openBookModal(book) {

    // Store the selected book.
    editingBook = book;

    // Display book information.
    editBookInfo.hidden = false;

    editBookTitle.textContent = book.title;
    editBookAuthor.textContent = book.author || "Unknown Author";

    editBookCover.src = book.cover_url || "assets/images/cover_placeholder.jpg";

    editBookCover.onerror = function() {
        this.src = "assets/images/cover_placeholder.jpg";
    };

    // Set current book status and rating.
    statusInput.value = book.status;
    ratingInput.value = book.rating ?? 0;

    // Reset shelf selection.
    customShelfSelect.value = "";

    await loadCustomShelves();

    // Show modal.
    addBookModal.style.display = "flex";
}

// Close the book detail modal.
closeBookModalButton.addEventListener("click", function() {

    addBookModal.style.display = "none";

    editingBook = null;
    editBookInfo.hidden = true;
});



// Redirect to books page with the current shelf ID
document.getElementById("add-shelf-book-btn")
    .addEventListener("click", function() {

        window.location.href = `books.html?shelfId=${shelfId}`;

    });

// Save book changes.
addBookForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token || !editingBook) return;

    const status = statusInput.value;
    const rating = Number(ratingInput.value);
    const selectedShelfId = customShelfSelect.value;

    try {

        // Update the book's status and rating in the main library.
        const response = await fetch(
            `http://localhost:3000/api/library/${encodeURIComponent(editingBook.openlibrary_key)}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    status,
                    rating
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        // Add the book to another custom shelf if selected.
        if (
            selectedShelfId &&
            Number(selectedShelfId) !== shelfId
        ) {

            const shelfResponse = await fetch(
                `http://localhost:3000/api/shelves/${selectedShelfId}/books`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        bookId: editingBook.id
                    })
                }
            );

            const shelfData = await shelfResponse.json();

            if (!shelfResponse.ok) {
                throw new Error(shelfData.message);
            }
        }

        // Update the local book information.
        editingBook.status = status;
        editingBook.rating = rating;

        addBookModal.style.display = "none";
        editingBook = null;

        await loadShelfBooks();

        console.log("Book updated successfully!");

    } catch (error) {

        console.error("Error updating book:", error);
        alert(error.message);
    }
});

// Open the delete confirmation dialog.
deleteBookButton.addEventListener("click", function() {

    if (!editingBook) return;

    deleteDialog.showModal();
});

// Cancel book removal.
cancelDeleteButton.addEventListener("click", function() {

    deleteDialog.close();
});

// Remove the book from the current shelf.
confirmDeleteButton.addEventListener("click", async function() {

    const token = localStorage.getItem("token");

    if (!token || !editingBook) return;

    try {

        const response = await fetch(
            `http://localhost:3000/api/shelves/${shelfId}/books/${editingBook.id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not remove book.");
        }

        // Close dialogs.
        deleteDialog.close();
        addBookModal.style.display = "none";

        editingBook = null;

        // Reload shelf books.
        await loadShelfBooks();

        console.log("Book removed from shelf successfully!");

    } catch (error) {

        console.error("Error removing book:", error);
        alert(error.message);
    }
});