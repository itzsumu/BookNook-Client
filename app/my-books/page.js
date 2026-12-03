
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function MyBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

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

      setDeleteTarget(null);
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
            <div className="loading-spinner"></div>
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
                      onClick={() => setDeleteTarget(book)}
                      disabled={deletingId === book._id}
                    >
                      Delete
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

{/* Delete Confirmation Modal */}
{deleteTarget && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151D18] p-8 shadow-2xl text-center">

      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F0E9] text-[#285C40]">
        <span className="text-3xl">!</span>
      </div>

      <h2 className="text-2xl font-bold text-[#163D2B] dark:text-[#A8CDB2]">
        Delete This Book?
      </h2>

      <p className="mt-3 text-gray-600 dark:text-gray-300">
        Are you sure you want to remove this book from your collection?
      </p>

      <div className="mt-5 rounded-xl bg-[#E8F0E9] dark:bg-[#23382B] p-4">
        <p className="font-semibold text-[#163D2B] dark:text-white">
          {deleteTarget.title}
        </p>
        <p className="mt-1 text-sm text-[#52745D] dark:text-gray-300">
          This action cannot be undone.
        </p>
      </div>

      <div className="mt-7 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => setDeleteTarget(null)}
          disabled={deletingId === deleteTarget._id}
          className="flex-1 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800 transition"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => handleDelete(deleteTarget._id)}
          disabled={deletingId === deleteTarget._id}
          className="flex-1 rounded-xl bg-[#285C40] px-5 py-3 font-semibold text-white hover:bg-[#163D2B] disabled:opacity-60 transition"
        >
          {deletingId === deleteTarget._id
            ? "Deleting..."
            : "Delete Book"}
        </button>
      </div>
    </div>
  </div>
)}
{/* Footer */}
<Footer />
    </main>
  );
}
