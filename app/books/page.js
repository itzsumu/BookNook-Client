
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";

const categories = ["All", "Fiction", "Science", "History", "Kids", "Others"];

const coverStyles = [
  "book-cover-one",
  "book-cover-two",
  "book-cover-three",
];

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch books from MongoDB through Express API
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/books`);

        if (!response.ok) {
          throw new Error("Failed to load books.");
        }

        const data = await response.json();
        setBooks(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Search and category filtering
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title?.toLowerCase().includes(search.toLowerCase()) ||
      book.author?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main>
      {/* Reusable Navbar */}
      <Navbar />

      {/* Page Heading */}
      <section className="books-page-hero">
        <span className="eyebrow">
          <span className="eyebrow-line"></span>
          THE BOOKNOOK COLLECTION
        </span>

        <h1>Explore Our <span>Bookshelf.</span></h1>

        <p>
          Discover wonderful stories, explore new ideas, and find your next
          favorite book.
        </p>
      </section>

      {/* Books Collection */}
      <section className="all-books-section">
        <div className="books-toolbar">
          <div className="books-count">
            <h2>Our Collection</h2>
            <p>
              {loading ? "Loading books..." : `${filteredBooks.length} books found`}
            </p>
          </div>

          <input
            type="text"
            className="book-search"
            placeholder="Search by title or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category Filters */}
        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-button ${
                selectedCategory === category ? "category-active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="no-books">
            <h3>Loading your bookshelf...</h3>
            <p>Please wait while we fetch the books.</p>
          </div>
        ) : error ? (
          <div className="no-books">
            <span>✧</span>
            <h3>Unable to load books</h3>
            <p>{error}</p>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="all-books-grid">
            {filteredBooks.map((book, index) => {
              const availableCopies = Number(book.availableCopies ?? 0);
              const isOutOfStock = availableCopies <= 0;

              return (
                <article className="book-card" key={book._id}>
                  <div className={`book-cover ${coverStyles[index % coverStyles.length]}`}>
                    <span className="cover-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

{book.imageUrl ? (
  <img
    src={book.imageUrl}
    alt={book.title}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      display: "block",
    }}
  />
) : (
                      <>
                        <div className="cover-title">
                          {book.title}
                        </div>
                        <span className="cover-decoration">✳</span>
                      </>
                    )}
                  </div>

                  <div className="book-info">
                    <span className="book-category">{book.category}</span>
                    <h3>{book.title}</h3>
                    <p>by {book.author}</p>

                    <p
                      style={{
                        marginTop: "10px",
                        fontSize: "13px",
                        fontWeight: "700",
                        color: isOutOfStock ? "#D32F2F" : "#315C43",
                      }}
                    >
                      {isOutOfStock
                        ? "Out of Stock"
                        : `Available Copies: ${availableCopies}`}
                    </p>
                  </div>

                  <Link
                    href={`/books/${book._id}`}
                    className="book-details-link"
                  >
                    View Details <span>↗</span>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="no-books">
            <span>✧</span>
            <h3>No books found</h3>
            <p>Try another search or choose a different category.</p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <Link href="/" className="brand footer-brand">
          <span className="brand-icon">B.</span>
          <span>BookNook</span>
        </Link>

        <p>A little corner for every reader.</p>

        <span className="copyright">
          © {new Date().getFullYear()} BookNook. Made for book lovers.
        </span>
      </footer>
    </main>
  );
}
