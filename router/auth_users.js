const express = require('express');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = []; // Registered users array

// Check if username exists
const isValid = (username) => {
    return users.some(user => user.username === username);
}

// Check if username/password match
const authenticatedUser = (username, password) => {
    return users.some(user => user.username === username && user.password === password);
}

// ---------------- LOGIN ----------------
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) return res.status(400).json({ message: "Username and password required" });

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid username or password" });
    }

    // Store username in session (optional, can skip for Task 8)
    req.session = req.session || {};
    req.session.username = username;

    return res.status(200).json({ message: "Login successful" });
});

// ---------------- ADD/MODIFY REVIEW ----------------
regd_users.put("/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const reviewText = req.query.review;
    const username = req.query.username; // Use query parameter instead of session/JWT

    if (!username) return res.status(400).json({ message: "Username is required in query" });
    if (!reviewText) return res.status(400).json({ message: "Review text is required in query" });

    const book = books[isbn];
    if (!book) return res.status(404).json({ message: "Book not found with ISBN: " + isbn });

    if (!book.reviews) book.reviews = {};
    book.reviews[username] = reviewText; // Add or update review

    return res.status(200).json({
        message: "Review added/updated successfully",
        reviews: book.reviews
    });
});
// ---------------- DELETE REVIEW ----------------
regd_users.delete("/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.query.username; // username of the reviewer

    if (!username) return res.status(400).json({ message: "Username is required in query" });

    const book = books[isbn];
    if (!book) return res.status(404).json({ message: "Book not found with ISBN: " + isbn });

    if (!book.reviews || !book.reviews[username]) {
        return res.status(404).json({ message: "No review found for this user" });
    }

    // Delete the review for this user
    delete book.reviews[username];

    return res.status(200).json({
        message: `Review by '${username}' deleted successfully`,
        reviews: book.reviews
    });
});


module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
