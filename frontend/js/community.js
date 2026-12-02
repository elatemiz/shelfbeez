
const communityTabs = document.querySelectorAll(".community-tab");

const communityContents = document.querySelectorAll(".community-tab-content");

// Add click events to each tab
communityTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        // Remove active class from all tabs
        communityTabs.forEach(item => {
            item.classList.remove("active");
        });

        // Hide all tab contents
        communityContents.forEach(content => {
            content.classList.remove("active");
        });

        // Activate the clicked tab
        tab.classList.add("active");

        // Show the matching content
        const targetId = `${tab.dataset.tab}-content`;

        document.getElementById(targetId).classList.add("active");

    });

});


async function getCommunityShelves() {

    try {

        // Get the authentication token.
        const token = localStorage.getItem("token");

        // Fetch public shelves from the backend.
        const response = await fetch(
            "http://localhost:3000/api/shelves/community",
            {
                headers: token
                    ? { "Authorization": `Bearer ${token}` }
                    : {}
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load community shelves.");
        }

        renderCommunityShelves(data.shelves);

    } catch (error) {

        console.error("Error loading community shelves:", error);

    }
}

function renderCommunityShelves(shelves) {

    const shelvesGrid = document.getElementById("community-shelves-grid");

    shelvesGrid.innerHTML = "";

    if (shelves.length === 0) {
        shelvesGrid.innerHTML = "<p>No public shelves found yet.</p>";
        return;
    }

    shelves.forEach(function(shelf) {

        // Create the shelf card
        const shelfCard = document.createElement("article");
        shelfCard.classList.add("shelf-card");

        // Create the books container
        const shelfBooks = document.createElement("div");
        shelfBooks.classList.add("shelf-books");

        // Add decorative light
        const light = document.createElement("img");
        light.src = "assets/images/light.svg";
        light.alt = "";
        light.classList.add("decor-light");

        shelfBooks.appendChild(light);

        // Add book covers
        (shelf.books || []).forEach(function(book) {

            const shelfBook = document.createElement("div");
            shelfBook.classList.add("shelf-book");

            const bookCover = document.createElement("img");

            bookCover.src = book.cover_url
                ? (book.cover_url.startsWith("http")
                    ? book.cover_url
                    : `http://localhost:3000${book.cover_url}`)
                : "images/book-placeholder.png";

            bookCover.alt = book.title;

            shelfBook.appendChild(bookCover);
            shelfBooks.appendChild(shelfBook);

        });

        // Create shelf information
        const shelfInfo = document.createElement("div");
        shelfInfo.classList.add("shelf-info");

        const shelfTitle = document.createElement("h3");
        shelfTitle.textContent = shelf.name;

        const shelfDetails = document.createElement("p");
        shelfDetails.textContent =
            `${shelf.bookCount} books · @${shelf.username}`;

        // Create the like section
        const shelfFooter = document.createElement("div");
        shelfFooter.classList.add("shelf-footer");

        // Create the like button
        const likeButton = document.createElement("button");
        likeButton.classList.add("shelf-like-btn");

        // Create the heart icon
const likeIcon = document.createElement("i");
likeIcon.setAttribute("data-lucide", "heart");
likeIcon.classList.add("like-icon");

// Set the initial like state.
if (shelf.isLikedByCurrentUser) {
    likeButton.classList.add("liked");
}



       // Create the like count
       const likeCount = document.createElement("span");
       likeCount.classList.add("like-count");
       likeCount.textContent = shelf.likeCount;

       // Add elements to the button
       likeButton.appendChild(likeIcon);
       likeButton.appendChild(likeCount);

       shelfFooter.appendChild(likeButton);

       // Handle shelf likes.
likeButton.addEventListener("click", async function(event) {

    // Prevent opening the owner's profile.
    event.stopPropagation();

    // Get the authentication token.
    const token = localStorage.getItem("token");

    // Require authentication.
    if (!token) {
        alert("Please log in to like a shelf.");
        return;
    }

    // Get the current like state.
    const isLiked = likeButton.classList.contains("liked");

    // Determine the request method.
    const method = isLiked ? "DELETE" : "POST";

    try {

        // Send the like or unlike request.
        const response = await fetch(
            `http://localhost:3000/api/shelves/${shelf.id}/like`,
            {
                method: method,
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        // Check whether the request was successful.
        if (!response.ok) {
            throw new Error(data.message || "Failed to update shelf like.");
        }

        // Update the like state.
        likeButton.classList.toggle("liked", !isLiked);

        // Update the like count.
        const currentCount = Number(likeCount.textContent);

        likeCount.textContent = isLiked
            ? currentCount - 1
            : currentCount + 1;

    } catch (error) {

        console.error("Error updating shelf like:", error);
        alert(error.message);

    }

});


        shelfInfo.appendChild(shelfTitle);
        shelfInfo.appendChild(shelfDetails);

        // Add elements to card
        shelfCard.appendChild(shelfBooks);
        shelfCard.appendChild(shelfInfo);

        shelfCard.appendChild(shelfFooter);

        // Open the shelf owner's profile
        shelfCard.addEventListener("click", function() {
            window.location.href =
                `profile.html?username=${encodeURIComponent(shelf.username)}`;
        });

        // Add card to grid
        shelvesGrid.appendChild(shelfCard);

    });

      // Render all Lucide icons after creating the cards.
      lucide.createIcons();
}


// Load community shelves when the page opens
getCommunityShelves();

