
// Get the shelf ID from the URL
const urlParams = new URLSearchParams(window.location.search);
const shelfId = Number(urlParams.get("id"));

// Check if the shelf ID is valid
if (!Number.isInteger(shelfId) || shelfId <= 0) {
    document.getElementById("shelf-detail-name").textContent = "Invalid shelf";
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
            document.getElementById("shelf-detail-name").textContent = "Shelf not found";
            return;
        }

        // Display shelf information
        document.getElementById("shelf-detail-name").textContent = shelf.name;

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
        document.getElementById("shelf-detail-name").textContent = "Could not load shelf";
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


// Render books inside the shelf
function renderShelfBooks(books) {

    const shelfGrid = document.getElementById("shelf-detail-grid");

    shelfGrid.innerHTML = "";

    if (books.length === 0) {
        shelfGrid.innerHTML = `
            <p class="empty-shelves-message">
                There are no books in this shelf yet.
            </p>
        `;
        return;
    }

    books.forEach(function(book) {

        const bookCard = document.createElement("article");
        bookCard.classList.add("book-card");

        const cover = book.cover_url || "assets/images/cover_placeholder.jpg";

        bookCard.innerHTML = `
            <img src="${cover}" alt="${book.title}">
            <div class="book-info">
                <h3>${book.title}</h3>
                <p>${book.author || "Unknown Author"}</p>
            </div>
        `;

        bookCard.addEventListener("click", function() {
            window.location.href =
                `book-detail.html?id=${encodeURIComponent(book.openlibrary_key)}`;
        });

        shelfGrid.appendChild(bookCard);

    });
}
