CREATE TABLE shelf_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    shelf_id INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_user_shelf_like (user_id, shelf_id),

    CONSTRAINT fk_shelf_likes_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_shelf_likes_shelf
        FOREIGN KEY (shelf_id)
        REFERENCES shelves(id)
        ON DELETE CASCADE
);