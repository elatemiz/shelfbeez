
// Check whether the user is logged in.
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

let editingBookId = null;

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

let showAllActivities = false;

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

        // Refresh recent activities
        renderActivities();

    } catch (error) {
        console.error("Delete book error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
});


addBookForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const status = statusInput.value;
    const rating = Number(ratingInput.value);

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
        console.error("No logged-in user found.");
        return;
    }

    const user = JSON.parse(storedUser);

    const bookToEdit = user.books?.find(function(book) {
        return book.id === editingBookId;
    });

    if (!bookToEdit) {
        console.error("Book to edit was not found.");
        return;
    }

    // Store the old values before updating.
    const oldStatus = bookToEdit.status;
    const oldRating = Number(bookToEdit.rating) || 0;

    // Update the existing book.
    bookToEdit.status = status;
    bookToEdit.rating = rating;

    
    if (!Array.isArray(user.activities)) {
        user.activities = [];
    }

    // Track status changes.
    if (oldStatus !== status) {
        user.activities.push({
            id: Date.now(),
            type: "status-updated",
            bookTitle: bookToEdit.title,
            bookCover: bookToEdit.cover,
            oldStatus: oldStatus,
            newStatus: status,
            date: new Date().toISOString()
        });
    }

    // Track rating changes.
    if (oldRating !== rating) {
        user.activities.push({
            id: Date.now() + 1,
            type: "rating-updated",
            bookTitle: bookToEdit.title,
            bookCover: bookToEdit.cover,
            oldRating: oldRating,
            newRating: rating,
            date: new Date().toISOString()
        });
    }

    // Save the updated library.
    localStorage.setItem("user", JSON.stringify(user));

    renderActivities();

    // Close the modal.
    addBookModal.style.display = "none";

    // Refresh the bookshelf and book count.
    renderBooks();
    booksCount.textContent = user.books.length;

    // Reset the editing state.
    editingBookId = null;
    editBookInfo.hidden = true;
    submitBookButton.textContent = "Save Changes";

    console.log("Book updated:", bookToEdit);
});

function renderActivities() {

    const storedUser = localStorage.getItem("user");
    const currentUser = storedUser ? JSON.parse(storedUser) : null;

    // Clear the existing activity items.
    activityList.innerHTML = "";

    // If there is no user or no activity, stop here.
    if (!currentUser || !Array.isArray(currentUser.activities)) {
        return;
    }

    // Show the three most recent book additions.
    const allActivities = currentUser.activities
        .filter(function(activity) {
            return [
                "added",
                "deleted",
                "status-updated",
                "rating-updated"
            ].includes(activity.type);
           
        })
        .sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        })
        
        const activities = showAllActivities
            ? allActivities
            : allActivities.slice(0, 3);
             

        const statusLabels = {
            "want-to-read": "Want to Read",
            "reading": "Reading",
            "read": "Read"
        };

    activities.forEach(function(activity) {
        const activityItem = document.createElement("article");
        activityItem.classList.add("activity-item");

        const coverContainer = document.createElement("div");
        coverContainer.classList.add("activity-book-cover");

        const coverImage = document.createElement("img");

        coverImage.src = activity.bookCover
            ? `https://covers.openlibrary.org/b/id/${activity.bookCover}-M.jpg`
            : "assets/images/cover_placeholder.jpg";

        coverImage.alt = `${activity.bookTitle} book cover`;

        coverContainer.appendChild(coverImage);

        const activityContent = document.createElement("div");
        activityContent.classList.add("activity-content");

        const activityText = document.createElement("p");

        // Create the book title in bold.
        const bookTitle = document.createElement("strong");
        bookTitle.textContent = activity.bookTitle;

        if (activity.type === "added") {
            activityText.append("Added ");
            activityText.appendChild(bookTitle);
            activityText.append(" to the bookshelf.");
        } else if (activity.type === "deleted") {
            activityText.append("Removed ");
            activityText.appendChild(bookTitle);
            activityText.append(" from the bookshelf.");
        } else if (activity.type === "status-updated") {
            activityText.append("Changed status of ");
            activityText.appendChild(bookTitle);
            activityText.append(
                ` from ${statusLabels[activity.oldStatus] || activity.oldStatus}` +
                ` to ${statusLabels[activity.newStatus] || activity.newStatus}.`
            );
        } else if (activity.type === "rating-updated") {
            activityText.append("Changed rating of ");
            activityText.appendChild(bookTitle);
            activityText.append(
                ` from ${activity.oldRating} to ${activity.newRating} stars.`
            );
        }
       

        const activityDate = document.createElement("span");
        activityDate.classList.add("activity-date");
        activityDate.textContent = new Date(activity.date).toLocaleDateString();

        activityContent.appendChild(activityText);
        activityContent.appendChild(activityDate);

        activityItem.appendChild(coverContainer);
        activityItem.appendChild(activityContent);

        activityList.appendChild(activityItem);
    });
    
}


// Store the books retrieved from the backend
let libraryBooks = [];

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



        bookElement.addEventListener("click", function() {
            editingBookId = book.id;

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

loadUserBooks();
renderActivities();




         


