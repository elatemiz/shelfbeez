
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

    } catch (error) {
        console.error("Error loading shelf books:", error);
    }
}



// Render books inside the custom bookshelf
function renderShelfBooks(books) {

    const shelfRows = document.querySelectorAll(
        ".shelf-detail-page .profile-bookshelf .shelf-row"
    );

    // Clear all shelf rows
    shelfRows.forEach(function(row) {
        row.querySelector(".books").innerHTML = "";
    });

    if (books.length === 0) {
        const shelfBooksSection = document.querySelector(
            ".shelf-detail-bookshelf-wrapper"
        );

        shelfBooksSection.innerHTML = `
            <p class="empty-shelves-message">
                This shelf is empty. Add some books to get started!
            </p>
        `;

        return;
    }

    // Distribute books across shelf rows
    books.forEach(function(book, index) {

        const rowIndex = Math.floor(index / 12);

        // Stop if all available shelf rows are full
        if (rowIndex >= shelfRows.length) {
            return;
        }

        const booksContainer = shelfRows[rowIndex].querySelector(".books");

        const bookElement = document.createElement("div");
        bookElement.classList.add("book");

        const cover = book.cover_url ||
            "assets/images/cover_placeholder.jpg";

        bookElement.innerHTML = `
            <img
                src="${cover}"
                class="book-cover"
                alt="${book.title}"
                loading="lazy"
            >
            <div class="book-spine"></div>
        `;

        // Open book details when clicked
        bookElement.addEventListener("click", function() {
            window.location.href =
                `book-detail.html?id=${encodeURIComponent(book.openlibrary_key)}`;
        });

        booksContainer.appendChild(bookElement);

    });
}

// Redirect to books page with the current shelf ID
document.getElementById("add-shelf-book-btn")
    .addEventListener("click", function() {

        window.location.href = `books.html?shelfId=${shelfId}`;

    });
