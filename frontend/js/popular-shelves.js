
const popularShelvesGrid = document.querySelector("#popular-shelves-grid");

// Render all popular shelves received from the API.
function renderPopularShelves(shelves) {

    // Clear previously rendered shelf cards.
    popularShelvesGrid.innerHTML = "";

    // Loop through each shelf in the array.
    shelves.forEach(function(shelf) {

        // Create a new article element for the shelf card.
        const shelfCard = document.createElement("article");

        // Add the shelf-card CSS class for styling.
        shelfCard.classList.add("shelf-card");


        // Create a container for the shelf's book covers.
        const shelfBooks = document.createElement("div");

        // Add the shelf-books CSS class.
        shelfBooks.classList.add("shelf-books");


        // Add the decorative light image to the shelf.
        shelfBooks.innerHTML = `
            <img
                src="assets/images/light.svg"
                alt=""
                class="decor-light"
            >
        `;


        // Loop through each book inside the shelf.
        shelf.books.forEach(function(book) {

            // Create a container for an individual book.
            const shelfBook = document.createElement("div");

            // Add the shelf-book CSS class.
            shelfBook.classList.add("shelf-book");


            // Create an image element for the book cover.
            const bookCover = document.createElement("img");

            // Set the image source using the book's cover URL.
            bookCover.src = book.cover_url;

            // Set the alternative text using the book's title.
            bookCover.alt = book.title;


            // Add the book cover image to its container.
            shelfBook.appendChild(bookCover);

            // Add the book container to the shelf books section.
            shelfBooks.appendChild(shelfBook);

        });


        // Create a container for the shelf's information.
        const shelfInfo = document.createElement("div");

        // Add the shelf-info CSS class.
        shelfInfo.classList.add("shelf-info");


        // Display the shelf name, book count, and owner's username.
        shelfInfo.innerHTML = `
            <h3>${shelf.name}</h3>

            <p>
            <span class="shelf-book-count">${shelf.bookCount} books</span> · @${shelf.username}
            </p>
        `;


        // Add the book covers section to the shelf card.
        shelfCard.appendChild(shelfBooks);

        // Add the shelf information section to the shelf card.
        shelfCard.appendChild(shelfInfo);

        // Create the like section.
        const shelfFooter = document.createElement("div");
        shelfFooter.classList.add("shelf-footer");

        // Create the heart icon.
        const likeIcon = document.createElement("i");
        likeIcon.setAttribute("data-lucide", "heart");
        likeIcon.classList.add("like-icon");

        // Create the like count.
       const likeCount = document.createElement("span");
       likeCount.classList.add("like-count");
       likeCount.textContent = shelf.likeCount;

       // Create the like display.
       const likeDisplay = document.createElement("div");
       likeDisplay.classList.add("shelf-like-btn");

       // Add the heart icon and count.
       likeDisplay.appendChild(likeIcon);
       likeDisplay.appendChild(likeCount);

       // Add the like display to the footer.
       shelfFooter.appendChild(likeDisplay);

      // Add the footer to the shelf card.
      shelfCard.appendChild(shelfFooter);


        // Add a click event to open the shelf owner's profile.
        shelfCard.addEventListener("click", function() {

            // Redirect to the owner's profile using their username.
            window.location.href =
                `profile.html?username=${encodeURIComponent(shelf.username)}`;

        });


        // Add the completed shelf card to the popular shelves grid.
        popularShelvesGrid.appendChild(shelfCard);

    });

    // Render all Lucide icons after creating the cards.
    lucide.createIcons();

}

async function loadPopularShelves() {

    try {

        const response = await fetch(
            "http://localhost:3000/api/shelves/community"
        );

        if (!response.ok) {
            throw new Error("Failed to load community shelves.");
        }

        const data = await response.json();

        // Sort shelves by like count, from highest to lowest.
        const sortedShelves = data.shelves.sort(function(a, b) {
        return b.likeCount - a.likeCount;
        });

    // Select the 4 most liked shelves.
    const topShelves = sortedShelves.slice(0, 2);

    // Render the 4 most popular shelves.
    renderPopularShelves(topShelves);

    } catch (error) {

        console.error("Popular shelves error:", error);

    }

}

loadPopularShelves();