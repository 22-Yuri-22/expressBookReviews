const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Task 1 (synchronous): Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Task 2 (synchronous): Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  return res.status(200).send(JSON.stringify(book, null, 4));
});

// Task 3 (synchronous): Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author.toLowerCase();
  const matchingBooks = {};

  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author.toLowerCase() === author) {
      matchingBooks[isbn] = books[isbn];
    }
  });

  if (Object.keys(matchingBooks).length === 0) {
    return res.status(404).json({ message: "No books found for this author" });
  }

  return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
});

// Task 4 (synchronous): Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  const matchingBooks = {};

  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title.toLowerCase() === title) {
      matchingBooks[isbn] = books[isbn];
    }
  });

  if (Object.keys(matchingBooks).length === 0) {
    return res.status(404).json({ message: "No books found with this title" });
  }

  return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
});

// Task 5 (synchronous): Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  return res.status(200).send(JSON.stringify(book.reviews, null, 4));
});

// Task 10: Get all books using async/await with Axios
public_users.get('/async/books', async function (req, res) {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    const allBooks = response.data;
    if (!allBooks) {
      return res.status(404).json({ message: "No books found" });
    }
    return res.status(200).json(allBooks);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books", error: error.message });
  }
});

// Task 11: Get book details based on ISBN using Promise callbacks (.then/.catch) with Axios
public_users.get('/async/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  axios.get(`${BASE_URL}/`)
    .then((response) => {
      const book = response.data && response.data[isbn];
      if (!book) {
        return res.status(404).json({ message: "Book not found for ISBN" });
      }
      return res.status(200).json(book);
    })
    .catch((error) => {
      return res.status(500).json({ message: "Error retrieving book by ISBN", error: error.message });
    });
});

// Task 12: Get book details based on Author using async/await with Axios
public_users.get('/async/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();

  try {
    const response = await axios.get(`${BASE_URL}/`);
    const allBooks = response.data || {};
    const matchingBooks = {};

    Object.keys(allBooks).forEach((isbn) => {
      if (allBooks[isbn].author.toLowerCase() === author) {
        matchingBooks[isbn] = allBooks[isbn];
      }
    });

    if (Object.keys(matchingBooks).length === 0) {
      return res.status(404).json({ message: "No books found for this author" });
    }

    return res.status(200).json(matchingBooks);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author", error: error.message });
  }
});

// Task 13: Get book details based on Title using Promise callbacks (.then/.catch) with Axios
public_users.get('/async/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();

  axios.get(`${BASE_URL}/`)
    .then((response) => {
      const allBooks = response.data || {};
      const matchingBooks = {};

      Object.keys(allBooks).forEach((isbn) => {
        if (allBooks[isbn].title.toLowerCase() === title) {
          matchingBooks[isbn] = allBooks[isbn];
        }
      });

      if (Object.keys(matchingBooks).length === 0) {
        return res.status(404).json({ message: "No books found with this title" });
      }

      return res.status(200).json(matchingBooks);
    })
    .catch((error) => {
      return res.status(500).json({ message: "Error retrieving books by title", error: error.message });
    });
});

module.exports.general = public_users;

