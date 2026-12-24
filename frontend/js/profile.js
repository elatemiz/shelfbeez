
// Check whether the user is logged in.
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

let editingBookId = null;

let editingBookInfo = false;

let showAllActivities = false;

// Store the books retrieved from the backend
let libraryBooks = [];

// Store the activities retrieved from the backend
let userActivities = [];

const profileName = document.querySelector("#profile-name");
const profileUsername = document.querySelector("#profile-username");
const booksCount = document.querySelector("#books-count");
const profileAvatar = document.querySelector("#profile-avatar-img");
const profileBio = document.querySelector("#profile-bio");

const addBookButton = document.querySelector("#open-add-book-btn");
const addBookModal = document.querySelector("#add-book-modal");
const cancelBookButton = document.querySelector("#cancel-book-btn");
const deleteBookButton = document.querySelector("#delete-book-btn");
const closeBookModalButton = document.querySelector("#close-book-modal");
const modalTitle = document.querySelector(
    "#add-book-modal h2"
);

const addBookForm = document.querySelector("#add-book-form");

const editBookInfo = document.querySelector("#edit-book-info");
const editBookCover = document.querySelector("#edit-book-cover");
const editBookTitle = document.querySelector("#edit-book-title");
const editBookAuthor = document.querySelector("#edit-book-author");

const statusInput = document.querySelector("#book-status");
const ratingInput = document.querySelector("#book-rating");

const submitBookButton = document.querySelector("#add-book-form button[type='submit']");

const cancelDeleteButton = document.querySelector("#cancel-delete");
const confirmDeleteButton = document.querySelector("#confirm-delete");

const dialog = document.getElementById("delete-dialog");

const activityList = document.querySelector(".activity-list");

const editProfileButton = document.querySelector("#edit-profile-btn");
const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileForm = document.querySelector("#edit-profile-form");

const editProfileName = document.querySelector("#edit-profile-name");
const editProfileUsername = document.querySelector("#edit-profile-username");
const editProfileBio = document.querySelector("#edit-profile-bio");

const closeEditProfileButton = document.querySelector("#close-edit-profile");
const cancelEditProfileButton = document.querySelector("#cancel-edit-profile");

const avatarModal = document.querySelector("#avatar-modal");
const largeAvatar = document.querySelector("#large-avatar-img");

const closeAvatarModal = document.querySelector("#close-avatar-modal");
const changeAvatarButton = document.querySelector("#change-avatar-btn");

const uploadAvatarButton = document.querySelector("#upload-avatar-btn");
const avatarUploadInput = document.querySelector("#avatar-upload-input");
const removeAvatarButton = document.querySelector("#remove-avatar-btn");


const viewAllActivitiesLink = document.querySelector("#view-all-activities");

const customShelfSelect = document.querySelector("#custom-shelf-select");

let editingBookDatabaseId = null;

async function loadProfile() {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    const localUser = storedUser ? JSON.parse(storedUser) : null;

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/profile",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Profile loading error:", data.message);

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                localStorage.removeItem("isLoggedIn");
                localStorage.removeItem("user");

                window.location.href = "login.html";
            }

            return;
        }

        const user = {
            ...localUser,
            ...data.user,
            books: localUser?.books || [],
            profilePicture: localUser?.profilePicture || null
        };

        localStorage.setItem("user", JSON.stringify(user));

        profileName.textContent = user.name;
        profileUsername.textContent = `@${user.username}`;
        profileBio.textContent = user.bio || "Books, stories and little moments.";

        const defaultAvatar = "assets/images/profile_placeholder.png";

    if (user.avatar_url) {
       const imageUrl = `http://localhost:3000${user.avatar_url}`;

       profileAvatar.src = imageUrl;
    } else if (user.profilePicture) {
       profileAvatar.src = user.profilePicture;
    } else {
       profileAvatar.src = defaultAvatar;
    }
        const books = user.books || [];
        booksCount.textContent = books.length;

    } catch (error) {
        console.error("Profile loading error:", error);
    }
}

loadProfile();


viewAllActivitiesLink.addEventListener("click", function(event){
    event.preventDefault();

    showAllActivities = !showAllActivities;

    viewAllActivitiesLink.textContent = showAllActivities
        ? "Show Less"
        : "View All";

    renderActivities();
});

editProfileButton.addEventListener("click", function() {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
        console.error("No logged-in user found.");
        return;
    }

    const user = JSON.parse(storedUser);

    editProfileName.value = user.name || "";
    editProfileUsername.value = user.username || "";
    editProfileBio.value = user.bio || "";

    editProfileModal.showModal();
});


editProfileForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
        console.error("No authentication token found.");
        window.location.href = "login.html";
        return;
    }

    const name = editProfileName.value.trim();
    const username = editProfileUsername.value.trim();
    const bio = editProfileBio.value.trim();

    if (!name || !username) {
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/profile",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    name,
                    username,
                    bio
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        // Save the updated user information.
        localStorage.setItem("user", JSON.stringify(data.user));

        // Update the profile page.
        profileName.textContent = data.user.name;
        profileUsername.textContent = `@${data.user.username}`;
        profileBio.textContent = data.user.bio || "Books, stories and little moments.";

        editProfileModal.close();

        if (typeof updateNavbar === "function") {
            updateNavbar();
        }

        alert("Profile updated successfully!");

    } catch (error) {
        console.error("Profile update error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});

// Close the edit profile modal
closeEditProfileButton.addEventListener("click", function() {
    editProfileModal.close();
});

// Cancel profile editing
cancelEditProfileButton.addEventListener("click", function() {
    editProfileModal.close();
});


//Profile Avatar:

profileAvatar.addEventListener("click", function() {
    largeAvatar.src = profileAvatar.src;
    avatarModal.showModal();
});

changeAvatarButton.addEventListener("click", function(){
    largeAvatar.src = profileAvatar.src;
    avatarModal.showModal();
});

closeAvatarModal.addEventListener("click", function(){
    avatarModal.close();
});

//Upload Avatar
uploadAvatarButton.addEventListener("click", function() {
    avatarUploadInput.click();
});


avatarUploadInput.addEventListener("change", async function() {
    const file = avatarUploadInput.files[0];

    if (!file) {
        return;
    }

    // Validate the selected file.
    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        avatarUploadInput.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image size must be smaller than 2 MB.");
        avatarUploadInput.value = "";
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    // Prepare the image for upload.
    //allows to send the file via an HTTP request. The name "avatar" here must match the "avatar" specified in `upload.single("avatar")` on the backend.
    const formData = new FormData();
    formData.append("avatar", file);

    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/profile/avatar",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to upload profile picture.");
            return;
        }

        // Preserve the user's existing local data.
        const storedUser = localStorage.getItem("user");
        const localUser = storedUser ? JSON.parse(storedUser) : {};

        const updatedUser = {
            ...localUser,
            ...data.user
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Display the uploaded image.
        const imageUrl = `http://localhost:3000${data.user.avatar_url}`;

        profileAvatar.src = imageUrl;
        largeAvatar.src = imageUrl;

        avatarUploadInput.value = "";
        avatarModal.close();

    } catch (error) {
        console.error("Avatar upload error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});

//Remove Avatar:

removeAvatarButton.addEventListener("click", async function() {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }
    
    //tell the backend to remove the photo via a DELETE request.
    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/profile/avatar",
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to remove profile picture.");
            return;
        }

        // Update the local user data.
        const storedUser = localStorage.getItem("user");
        const user = storedUser ? JSON.parse(storedUser) : {};

        Object.assign(user, data.user);
        delete user.profilePicture;

        localStorage.setItem("user", JSON.stringify(user));

        // Display the default avatar.
        const defaultAvatar = "assets/images/profile_placeholder.png";

        profileAvatar.src = defaultAvatar;
        largeAvatar.src = defaultAvatar;

        avatarModal.close();

    } catch (error) {
        console.error("Avatar removal error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});


addBookButton.addEventListener("click", function(){

    window.location.href = "books.html";
     
});

closeBookModalButton.addEventListener("click", function(){
    addBookModal.style.display = "none";
    editingBookId = null;
    editingBookDatabaseId = null;
    editBookInfo.hidden = true;
    submitBookButton.textContent = "Save Changes";
});

deleteBookButton.addEventListener("click", function(){
    
    dialog.showModal();

});

cancelDeleteButton.addEventListener("click", function(){
    
    dialog.close();
    
});


confirmDeleteButton.addEventListener("click", async function() {

    // Get the authentication token
    const token = localStorage.getItem("token");

    // Check whether the token and book ID exist
    if (!token || !editingBookId) {
        console.error("Token or book ID is missing.");
        return;
    }

    try {

        // Send a DELETE request to the backend
        const response = await fetch(
            `http://localhost:3000/api/library/${encodeURIComponent(editingBookId)}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        // Handle API errors
        if (!response.ok) {
            console.error("Delete book error:", data.message);
            alert(data.message);
            return;
        }

        console.log("Book deleted successfully:", data);

        // Close the confirmation dialog and edit modal
        dialog.close();
        addBookModal.style.display = "none";

        // Reset the editing state
        editingBookId = null;

        // Reload the library from the backend
        await loadUserBooks();

        // Refresh the book count
        booksCount.textContent = libraryBooks.length;

       // Refresh recent activities from the backend
       await loadUserActivities();

    } catch (error) {
        console.error("Delete book error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});

addBookForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const status = statusInput.value;
    const rating = Number(ratingInput.value);
    const selectedShelfId = customShelfSelect.value;

    const token = localStorage.getItem("token");

    // Check whether the user and book are valid.
    if (!token || !editingBookId || !editingBookDatabaseId) {
        console.error("Token or book ID is missing.");
        return;
    }

    try {

        // Update the book's status and rating.
        const response = await fetch(
            `http://localhost:3000/api/library/${encodeURIComponent(editingBookId)}`,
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

        // Add the book to the selected custom shelf.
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
                        bookId: editingBookDatabaseId
                    })
                }
            );

            const shelfData = await shelfResponse.json();

            if (!shelfResponse.ok) {
                throw new Error(shelfData.message);
            }
        }

        console.log("Book updated successfully!");

        // Close the modal.
        addBookModal.style.display = "none";

        // Reset the editing state.
        editingBookId = null;
        editingBookDatabaseId = null;
        editingBookInfo.hidden = true;
        submitBookButton.textContent = "Save Changes";

        // Reload the library and activities.
        await loadUserBooks();
        await loadUserActivities();

        console.log("Library and activities updated successfully.");

    } catch (error) {

        console.error("Save book error:", error);
        alert(error.message);
    }
});




async function loadUserActivities() {

    try {

        // Send a GET request to retrieve user activities.
        const response = await fetch(
            "http://localhost:3000/api/library/activities",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        // Check whether the request was successful.
        if (!response.ok) {
            console.error("Failed to load activities:", data.message);
            return;
        }

        // Store the activities received from the backend.
        userActivities = data.activities;

        // Display the activities.
        renderActivities();

    } catch (error) {

        // Handle unexpected errors.
        console.error("Activities loading error:", error);
    }
}

function renderActivities() {

    // Clear the existing activity items.
    activityList.innerHTML = "";

    // Stop if there are no activities.
    if (!Array.isArray(userActivities) || userActivities.length === 0) {
        return;
    }

    // Show all activities or only the three most recent ones.
    const activities = showAllActivities
        ? userActivities
        : userActivities.slice(0, 3);

    activities.forEach(function(activity) {

        const activityItem = document.createElement("article");
        activityItem.classList.add("activity-item");

        const coverContainer = document.createElement("div");
        coverContainer.classList.add("activity-book-cover");

        const coverImage = document.createElement("img");

        // Use the cover URL received from the backend.
        coverImage.src = activity.book_cover || "assets/images/cover_placeholder.jpg";
        coverImage.alt = `${activity.book_title || "Book"} book cover`;

        coverContainer.appendChild(coverImage);

        const activityContent = document.createElement("div");
        activityContent.classList.add("activity-content");

        const activityText = document.createElement("p");

        // Create the book title in bold.
        const bookTitle = document.createElement("strong");
        bookTitle.textContent = activity.book_title || "Unknown Book";

        if (activity.type === "added") {
            activityText.append("Added ");
            activityText.appendChild(bookTitle);
            activityText.append(" to the bookshelf.");

        } else if (activity.type === "deleted") {
            activityText.append("Removed ");
            activityText.appendChild(bookTitle);
            activityText.append(" from the bookshelf.");

        } else if (activity.type === "status_updated") {
            activityText.append("Updated the reading status of ");
            activityText.appendChild(bookTitle);
            activityText.append(".");

        } else if (activity.type === "rating_updated") {
            activityText.append("Updated the rating of ");
            activityText.appendChild(bookTitle);
            activityText.append(".");
        }

        const activityDate = document.createElement("span");
        activityDate.classList.add("activity-date");
        activityDate.textContent = new Date(activity.created_at).toLocaleDateString();

        activityContent.appendChild(activityText);
        activityContent.appendChild(activityDate);

        activityItem.appendChild(coverContainer);
        activityItem.appendChild(activityContent);

        activityList.appendChild(activityItem);
    });
}

async function loadUserBooks() {

    // Get the authentication token
    const token = localStorage.getItem("token");

    if (!token) {
        console.error("No authentication token found.");
        window.location.href = "login.html";
        return;
    }

    try {
        // Fetch the user's library from the backend
        const response = await fetch("http://localhost:3000/api/library", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Unable to load books:", data.message);
            return;
        }

        // Convert backend book fields to the frontend book format
        libraryBooks = data.books.map(function(book) {
            return {
                bookId: book.id,
                id: book.openlibrary_key,
                title: book.title,
                author: book.author,
                cover: book.cover_url,
                status: book.status,
                rating: book.rating || 0
            };
        });

        console.log("Books loaded from backend:", libraryBooks);

        // Render the retrieved books
        renderBooks();

        // Update the total book count
        booksCount.textContent = libraryBooks.length;

    } catch (error) {
        console.error("Error loading library:", error);
    }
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

        // Add the user's custom shelves.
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


function renderBooks() {
    // Use the books loaded from the backend
    const books = libraryBooks;

    const bookshelves = document.querySelectorAll(".books");

    // Clear all shelf containers first.
    bookshelves.forEach(function(shelf) {
        shelf.innerHTML = "";
    });

    if (!books.length) {
        return;
    }

    let currentShelfIndex = 0;
    const booksPerShelf = 20;

    // Place each book into a shelf container.
    books.forEach(function(book, index) {
        
        console.log("Book title:", book.title);
        console.log("Cover value:", book.cover);
        console.log("Cover type:", typeof book.cover);

        const bookElement = document.createElement("div");
        bookElement.classList.add("book");
       
        // Book cover
        const coverImage = document.createElement("img");
        coverImage.classList.add("book-cover");
        coverImage.alt = book.title;
        
        // Open Library cover ID, URL, or fallback image

        if (book.cover) {
            coverImage.src = typeof book.cover === "number"
                ? `https://covers.openlibrary.org/b/id/${book.cover}-M.jpg`
                : book.cover;
        } else {
            coverImage.src = "assets/images/cover_placeholder.jpg";
        }

        coverImage.onerror = function() {
            console.log("Cover failed to load:", book.title);
            console.log("Attempted URL:", coverImage.src);
        
            coverImage.onerror = null;
            coverImage.src = "assets/images/cover_placeholder.jpg";
        };
      
     
        // Add only the cover to the book element

        // Create the book spine on the left side
        const bookSpine = document.createElement("div");
        bookSpine.classList.add("book-spine");

        // Keep the cover image
        bookElement.appendChild(bookSpine);
        bookElement.appendChild(coverImage);



        bookElement.addEventListener("click", async function() {
            editingBookId = book.id;

            editingBookDatabaseId = book.bookId;

            modalTitle.textContent = "Book Detail";

            //show the selected book's information
            editBookInfo.hidden = false;

            editBookTitle.textContent = book.title;
            editBookAuthor.textContent = book.author || "Unknown Author";

            //display the book cover:
            if(book.cover){
                editBookCover.src = typeof book.cover === "number"
                ? `https://covers.openlibrary.org/b/id/${book.cover}-M.jpg`
                : book.cover;
            } else {
                editBookCover.src = "assets/images/cover_placeholder.jpg";
            }

            editBookCover.onerror = function() {
                editBookCover.onerror = null;
                editBookCover.src = "assets/images/cover_placeholder.jpg";
            };

            // Load the current book's values.
            statusInput.value = book.status;
            ratingInput.value = book.rating;

            await loadCustomShelves();
            customShelfSelect.value = "";

            // Open the modal in edit mode.
            addBookModal.style.display = "flex";
            submitBookButton.textContent = "Save Changes";

        });
        
        
        // Add the book to the current shelf.
        bookshelves[currentShelfIndex].appendChild(bookElement);

        // Move to the next shelf after 20 books.
        if (
            bookshelves[currentShelfIndex].children.length >= booksPerShelf &&
            currentShelfIndex < bookshelves.length - 1
        ) {
            currentShelfIndex++;
        }

    });
}


// ===================================
// CREATE SHELF MODAL
// ===================================

// Get the modal elements.
const createShelfModal = document.getElementById("create-shelf-modal");
const createShelfBtn = document.getElementById("create-shelf-btn");
const closeCreateShelfBtn = document.getElementById("close-create-shelf");
const cancelCreateShelfBtn = document.getElementById("cancel-create-shelf");
const createShelfForm = document.getElementById("create-shelf-form");

// Open the create shelf modal.
createShelfBtn.addEventListener("click", function() {
    createShelfModal.showModal();
});

// Close the create shelf modal.
function closeCreateShelfModal() {

    createShelfModal.close();

    // Reset the form fields.
    createShelfForm.reset();

}

// Close modal with the X button.
closeCreateShelfBtn.addEventListener("click", closeCreateShelfModal);

// Close modal with the Cancel button.
cancelCreateShelfBtn.addEventListener("click", closeCreateShelfModal);

// Handle the create shelf form submission.
createShelfForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // Get the form values.
    const shelfName = document.getElementById("shelf-name").value.trim();
    const shelfDescription = document.getElementById("shelf-description").value.trim();
    const shelfVisibility = Number(document.getElementById("shelf-visibility").value);

    // Get the authentication token.
    const token = localStorage.getItem("token");

    try {

        // Send the new shelf to the backend.
        const response = await fetch("http://localhost:3000/api/shelves", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                name: shelfName,
                description: shelfDescription,
                is_public: shelfVisibility
            })

        });

        const data = await response.json();

        // Check if the request was successful.
        if (!response.ok) {
            alert(data.message || "Could not create the shelf.");
            return;
        }

        alert("Shelf created successfully!");

        // Close the modal and reset the form.
        closeCreateShelfModal();

        console.log("Created shelf:", data);

    } catch (error) {

        console.error("Error creating shelf:", error);
        alert("Something went wrong. Please try again.");

    }

});

// ===================================
// LOAD USER SHELVES
// ===================================

async function loadUserShelves() {

    try {

        // Get the authentication token.
        const token = localStorage.getItem("token");

        // Fetch the user's shelves.
        const response = await fetch("http://localhost:3000/api/shelves", {

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        // Check if the request was successful.
        if (!response.ok) {
            console.error(data.message);
            return;
        }

        // Get the shelves container.
        const shelvesGrid = document.getElementById("custom-shelves-grid");

        // Clear the existing shelf cards.
        shelvesGrid.innerHTML = "";

        // Update the shelf count.
        document.getElementById("shelves-count").textContent = data.shelves.length;

        // Display a message if there are no shelves.
        if (data.shelves.length === 0) {

            shelvesGrid.innerHTML = `
                <p class="empty-shelves-message">
                    You haven't created any shelves yet.
                </p>
            `;

            return;
        }

        // Create a card for each shelf.
        data.shelves.forEach(shelf => {

            const shelfCard = document.createElement("div");
            shelfCard.classList.add("custom-shelf-card");

            shelfCard.innerHTML = `
                <div class="custom-shelf-card-header">

                    <h3>${shelf.name}</h3>

                    <span class="shelf-visibility">
                        ${Number(shelf.is_public) === 1 ? "Public" : "Private"}
                    </span>

                </div>

                <p class="custom-shelf-description">
                    ${shelf.description || "No description available."}
                </p>

                <div class="custom-shelf-card-footer">

                    <span>
                        <i data-lucide="book-open"></i>
                        ${shelf.bookCount} books
                    </span>

                    <button type="button" class="view-shelf-btn">
                        View Shelf
                    </button>

                </div>
            `;

            shelvesGrid.appendChild(shelfCard);
            
            const viewShelfBtn = shelfCard.querySelector(".view-shelf-btn");

            viewShelfBtn.addEventListener("click", function() {
            window.location.href = `shelf-detail.html?id=${shelf.id}`;
        });

       
    });

        // Render Lucide icons.
        lucide.createIcons();

    } catch (error) {

        console.error("Error loading shelves:", error);

    }

}

loadUserBooks();
loadUserActivities();
// Load the user's shelves when the profile page opens.
loadUserShelves();




         


