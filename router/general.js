const express = require('express');
let books = require("./booksdb.js");
const public_users = express.Router();

// Helper function to simulate async fetching
const getBooks = () => new Promise((resolve, reject) => {
    if (books) resolve(books);
    else reject("No books available");
});

// ---------------- GET ALL BOOKS ----------------
public_users.get('/', async (req, res) => {
    try {
        const allBooks = await getBooks();
        res.status(200).json(allBooks);
    } catch (error) {
        res.status(500).json({ message: "Error fetching books", error });
    }
});

// ---------------- GET BOOK BY ISBN ----------------
public_users.get('/isbn/:isbn', async (req, res) => {
    try {
        const allBooks = await getBooks();
        const book = allBooks[req.params.isbn];
        if (book) res.status(200).json(book);
        else res.status(404).json({ message: "Book not found with ISBN: " + req.params.isbn });
    } catch (error) {
        res.status(500).json({ message: "Error fetching books", error });
    }
});

// ---------------- GET BOOKS BY AUTHOR ONLY ----------------
public_users.get('/author/:author', async (req, res) => {
    try {
        const allBooks = await getBooks();
        const param = req.params.author;

        let filtered = [];

        // If param is a number, search by ISBN
        if (!isNaN(param)) {
            const book = allBooks[param];
            if (book) filtered.push({ author: book.author });
        } else {
            // Otherwise, search by author name (case-insensitive, partial match)
            filtered = Object.values(allBooks)
                .filter(b => b.author.toLowerCase().includes(param.toLowerCase()))
                .map(b => ({ author: b.author }));
        }

        if (filtered.length > 0) res.status(200).json(filtered);
        else res.status(404).json({ message: "No books found by author: " + param });
    } catch (error) {
        res.status(500).json({ message: "Error fetching books", error });
    }
});

// ---------------- GET BOOKS BY TITLE ONLY ----------------
public_users.get('/title/:title', async (req, res) => {
    try {
        const allBooks = await getBooks();
        const param = req.params.title;

        let filtered = [];

        // If param is a number, search by ISBN
        if (!isNaN(param)) {
            const book = allBooks[param];
            if (book) filtered.push({ title: book.title });
        } else {
            // Otherwise, search by title (case-insensitive, partial match)
            filtered = Object.values(allBooks)
                .filter(b => b.title.toLowerCase().includes(param.toLowerCase()))
                .map(b => ({ title: b.title }));
        }

        if (filtered.length > 0) res.status(200).json(filtered);
        else res.status(404).json({ message: "No books found with title: " + param });
    } catch (error) {
        res.status(500).json({ message: "Error fetching books", error });
    }
});



// ---------------- GET BOOK REVIEW ----------------
public_users.get('/review/:isbn', async (req, res) => {
    try {
        const allBooks = await getBooks();
        const book = allBooks[req.params.isbn];
        if (book) res.status(200).json(book.reviews);
        else res.status(404).json({ message: "Book not found with ISBN: " + req.params.isbn });
    } catch (error) {
        res.status(500).json({ message: "Error fetching book review", error });
    }
});

module.exports.general = public_users;
