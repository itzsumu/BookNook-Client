
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import Navbar from "../components/Navbar";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function MyBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const { data: session, isPending } = authClient.useSession();

  // Load books belonging to the logged-in user
  useEffect(() => {
    if (isPending) return;

    if (!session?.user?.email) {
      setBooks([]);
      setLoading(false);
      return;
    }

    const fetchMyBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/books`);

        if (!response.ok) {
          throw new Error("Failed to load your books.");
        }

        const data = await response.json();

        const myBooks = data.filter(
          (book) =>
            book.userEmail?.toLowerCase() ===
            session.user.email.toLowerCase()
        );

        setBooks(myBooks);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyBooks();
  }, [session, isPending]);

  // Search
  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Statistics
  const totalCopies = books.reduce(
    (total, book) => total + Number(book.totalCopies || 0),
    0
  );

  // Delete book from MongoDB
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const response = await apiFetch(`/books/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete book.");
      }

      setBooks((currentBooks) =>
        currentBooks.filter((book) => book._id !== id)
      );
    } catch (err) {
      setError(err.message || "Could not delete the book.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="my-books-page">
      <Navbar />

      {/* Hero Section */}
      <section className="my-books-hero">
        <div className="my-books-hero-content">
          <span className="my-books-eyebrow">
            YOUR PERSONAL COLLECTION
          </span>

          <h1>
            Every book has
            <br />
            <em>a place here.</em>
          </h1>

          <p>
            Keep your collection close, manage your books,
            and share the stories you love with others.
          </p>

          <Link href="/add-book" className="my-books-add-btn">
            <span>+</span> Add New Book
          </Link>
        </div>

        <div className="my-books-hero-art">
          <div className="my-books-art-circle"></div>

          <div className="my-books-art-book book-one">
            <span>THE ART OF</span>
            <strong>Reading</strong>
            <small>Every page matters.</small>
          </div>

          <div className="my-books-art-book book-two">
            <span>A WORLD OF</span>
            <strong>Stories</strong>
          </div>

          <div className="my-books-art-note">
            A collection of little adventures.
          </div>
        </div>
      </section>

      {/* Collection Content */}
      <section className="my-books-content">
        {/* Statistics */}
        <div className="my-books-stats">
          <div className="my-books-stat">
            <span className="stat-icon">▤</span>
            <div>
              <p>Total Books</p>
              <h3>{books.length.toString().padStart(2, "0")}</h3>
            </div>
          </div>

          <div className="my-books-stat">
            <span className="stat-icon">▥</span>
            <div>
              <p>Total Copies</p>
              <h3>{totalCopies.toString().padStart(2, "0")}</h3>
            </div>
          </div>

          <div className="my-books-stat">
            <span className="stat-icon">✧</span>
            <div>
              <p>Collection Status</p>
              <h3>Growing</h3>
            </div>
          </div>
        </div>

        {/* Heading and Search */}
        <div className="my-books-heading-row">
          <div>
            <span className="my-books-eyebrow">
              THE LIBRARY SHELF
            </span>

            <h2>Books I've Shared</h2>
            <p>Your collection, all in one place.</p>
          </div>

          <div className="my-books-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search your collection..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p style={{ color: "#b42318", marginBottom: "20px" }}>
            {error}
          </p>
        )}

        {/* Loading */}
        {loading ? (
          <div className="my-books-empty">
            <h3>Loading your collection...</h3>
            <p>Please wait a moment.</p>
          </div>
        ) : !session?.user ? (
          <div className="my-books-empty">
            <span>✧</span>
            <h3>Please log in</h3>
            <p>Log in to view and manage your collection.</p>
            <Link href="/login" className="my-books-add-btn">
              Log In
            </Link>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="my-books-grid">
            {filteredBooks.map((book, index) => (
              <article className="my-book-card" key={book._id}>
                <div className="my-book-cover">
                  {book.imageUrl ? (
                    <img
                      src={book.imageUrl}
                      alt={book.title}
                    />
                  ) : (
                    <div
                      className={`book-cover ${
                        [
                          "book-cover-one",
                          "book-cover-two",
                          "book-cover-three",
                        ][index % 3]
                      }`}
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "20px",
                      }}
                    >
                      <span className="cover-title">
                        {book.title}
                      </span>
                    </div>
                  )}

                  <span className="my-book-category">
                    {book.category}
                  </span>
                </div>

                <div className="my-book-info">
                  <h3>{book.title}</h3>

                  <p className="my-book-author">
                    {book.author}
                  </p>

                  <div className="my-book-card-bottom">
                    <span>
                      {book.availableCopies} copies available
                    </span>
                    <span className="my-book-status">Listed</span>
                  </div>

                  <div className="my-book-actions">
                    <Link
                      href={`/my-books/edit/${book._id}`}
                      className="my-book-edit"
                    >
                      Edit Book
                    </Link>

                    <button
                      type="button"
                      className="my-book-delete"
                      onClick={() => handleDelete(book._id)}
                      disabled={deletingId === book._id}
                    >
                      {deletingId === book._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="my-books-empty">
            <span>✧</span>
            <h3>No books found</h3>

            <p>
              {books.length === 0
                ? "Your collection is waiting for its first story."
                : "Try searching with another title or author."}
            </p>

            {books.length === 0 && (
              <Link href="/add-book" className="my-books-add-btn">
                Add Your First Book
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="my-books-footer">
        <Link href="/" className="my-books-logo">
          Book<span>Nook.</span>
        </Link>

        <p>A Little Corner for Every Reader.</p>

        <span>© 2026 BookNook. Made for book lovers.</span>
      </footer>
    </main>
  );
}
