const express = require("express");
const axios = require("axios");
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const doesExist = (username) => {
  return users.some((user) => user.username === username);
};

const getAllBooks = () => {
  return books;
};


// 1.Get the book list available in the shop
public_users.get("/", async (req, res) => {
  try {
    const allBooks = await getAllBooks();
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (e) {
    res.status(500).send(e);
  }
});

// 2.Get book details based on ISBN
public_users.get("/isbn/:isbn", async (req, res) => {
  const targetISBN = parseInt(req.params.isbn);
  const targetBook = await books[targetISBN];
  if (!targetBook) {
    return res.status(404).json({ message: "ISBN not found." });
  } else {
    return res.status(200).json(targetBook);
  }
});


// 3.Get all books by the author
public_users.get("/author/:author", async (req, res) => {
  // get array of matching book objects
  const matchingBooks = Object.values(await books).filter(
    (book) => book.author.toLowerCase() === req.params.author.toLowerCase()
  );
  if (matchingBooks.length > 0) {
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } else {
    return res.status(404).json({ message: "No books by that author." });
  }
});

//4. Get all books based on title
public_users.get("/title/:title", async (req, res) => {
  const matchingTitle = Object.values(await books).filter(
    (book) => book.title.toLowerCase() === req.params.title.toLowerCase()
  )[0];
  if (matchingTitle) {
    return res.status(200).json(matchingTitle);
  } else {
    return res.status(404).json({ message: "Title not found." });
  }
});

// 5.Get book review
public_users.get("/review/:isbn", function (req, res) {
  const targetISBN = req.params.isbn;
  const targetBook = books[targetISBN];
  if (targetBook) {
    return res.status(200).send(JSON.stringify(targetBook.reviews, null, 4));
  } else {
    return res.status(404).json({ message: "ISBN not found." });
  }
});

// 6. Register new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({ message: "Missing username or password" });
  } else if (doesExist(username)) {
    return res.status(404).json({ message: "user already exists." });
  } else {
    users.push({ username: username, password: password });
    return res
      .status(200)
      .json({ message: "User successfully registered.  Please login." });
  }
});

// 10 get all books using an async callback function
public_users.get("/books", (req, res) => {
  // Simulate async behavior using a callback
  function getAllBooks(callback) {
    // Simulate async DB fetch (like Mongo, etc.)
    setTimeout(() => {
      if (books) {
        callback(null, books);
      } else {
        callback("No books available", null);
      }
    }, 100); // small delay to simulate async work
  }

  // Use the callback
  getAllBooks((err, result) => {
    if (err) {
      res.status(500).json({ message: err });
    } else {
      res.status(200).json(result);
    }
  });
});


// 11.Search by ISBN – Using Promises
public_users.get("/search-by-isbn", (req, res) => {
  const isbn = req.query.isbn; // <-- get from query string

  if (!isbn) {
    return res.status(400).json({ message: "Missing 'isbn' query parameter" });
  }

  const getBookByISBN = new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) {
      resolve(book);
    } else {
      reject("Book not found");
    }
  });

  getBookByISBN
    .then((book) => res.status(200).json(book))
    .catch((err) => res.status(404).json({ message: err }));
});

// 12.Search by Author
public_users.get("/search-by-author", (req, res) => {
  const author = req.query.author;

  if (!author) {
    return res.status(400).json({ message: "Missing 'author' query parameter" });
  }

  const getBooksByAuthor = new Promise((resolve, reject) => {
    const matchedBooks = Object.values(books).filter(
      (book) => book.author.toLowerCase().includes(author.toLowerCase())
    );

    if (matchedBooks.length > 0) {
      resolve(matchedBooks);
    } else {
      reject("No books found for this author");
    }
  });

  getBooksByAuthor
    .then((result) => res.status(200).json(result))
    .catch((err) => res.status(404).json({ message: err }));
});

// 13.Search by Title
public_users.get("/search-by-title", (req, res) => {
  const title = req.query.title;

  if (!title) {
    return res.status(400).json({ message: "Missing 'title' query parameter" });
  }

  const getBooksByATitle = new Promise((resolve, reject) => {
    const matchedBooks = Object.values(books).filter(
      (book) => book.title.toLowerCase().includes(title.toLowerCase())
    );

    if (matchedBooks.length > 0) {
      resolve(matchedBooks);
    } else {
      reject("No books found for this title");
    }
  });

  getBooksByATitle
    .then((result) => res.status(200).json(result))
    .catch((err) => res.status(404).json({ message: err }));
});


module.exports.general = public_users;
