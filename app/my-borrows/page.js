
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MyBorrows() {
  const [borrows, setBorrows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [returningId, setReturningId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [returnTarget, setReturnTarget] = useState(null);

  const { data: session, isPending } = authClient.useSession();

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });
  };

  const getReturnDate = (borrowDate) => {
    if (!borrowDate) return null;

    const date = new Date(borrowDate);
    date.setDate(date.getDate() + 14);

    return date;
  };

  const fetchBorrows = async () => {
    if (!session?.user?.email) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiFetch("/borrows");

      if (!response.ok) {
        throw new Error("Failed to load your borrowed books.");
      }

      const data = await response.json();
      setBorrows(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      setLoading(false);
      return;
    }

    fetchBorrows();
  }, [session, isPending]);

  const handleReturn = async (borrowId) => {
    if (!session?.user?.email) return;

    try {
      setReturningId(borrowId);
      setMessage("");

      const response = await apiFetch(`/borrows/${borrowId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to return this book.");
      }

      setMessage("Book returned successfully!");
      setMessageType("success");
      setReturnTarget(null);

      await fetchBorrows();
    } catch (err) {
      setMessage(err.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setReturningId(null);
    }
  };

  const filteredBorrows = borrows.filter((book) =>
    `${book.bookTitle || ""} ${book.bookAuthor || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const currentlyBorrowed = borrows.filter(
    (book) => book.status === "Borrowed"
  );

  const returnedBooks = borrows.filter(
    (book) => book.status === "Returned"
  );

  if (isPending || loading) {
    return (
      <main className="borrows-empty">
        <Navbar />
        <div className="loading-spinner"></div>
        <h3>Loading your borrowed books...</h3>
        <p>Please wait while we fetch your reading collection.</p>
        <Footer />
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="borrows-empty">
        <Navbar />
        <span>✧</span>
        <h3>Please log in first.</h3>
        <p>Log in to see your borrowed books.</p>
        <Link href="/login" className="borrows-explore-btn">
          Log In <span>↗</span>
        </Link>
        <Footer />
      </main>
    );
  }

  return (
    <main className="my-borrows-page">
      <Navbar />

      {/* Hero Section */}
      <section className="borrows-hero">
        <div className="borrows-hero-content">
          <span className="borrows-eyebrow">
            YOUR PERSONAL READING SPACE
          </span>

          <h1>
            Every borrowed book,
            <br />
            <em>a new adventure.</em>
          </h1>

          <p>
            Your next favorite story might already be on your shelf.
            Keep track of your borrowed books and enjoy every page.
          </p>

          <Link href="/books" className="borrows-explore-btn">
            Discover Your Next Read <span>↗</span>
          </Link>
        </div>

        <div className="borrows-hero-art">
          <div className="borrows-art-circle"></div>

          <div className="borrows-art-book">
            <span>BOOKNOOK EDITION</span>
            <strong>
              Lost in
              <br />
              a good
              <br />
              story.
            </strong>
            <small>Read • Imagine • Repeat</small>
          </div>

          <div className="borrows-art-note">
            Your next chapter awaits ✧
          </div>
        </div>
      </section>

      {/* Borrowed Books Content */}
      <section className="borrows-content">
        <div className="borrows-tabs">
          <Link href="/my-books">My Books</Link>

          <Link href="/my-borrows" className="selected">
            My Borrows
          </Link>
        </div>

        {/* Statistics */}
        <div className="borrows-stats">
          <div className="borrows-stat">
            <span className="borrows-stat-icon">▤</span>
            <div>
              <p>Currently Borrowed</p>
              <h3>
                {currentlyBorrowed.length.toString().padStart(2, "0")}
              </h3>
            </div>
          </div>

          <div className="borrows-stat">
            <span className="borrows-stat-icon">✧</span>
            <div>
              <p>Reading Status</p>
              <h3>
                {currentlyBorrowed.length > 0
                  ? "In Progress"
                  : "All Clear"}
              </h3>
            </div>
          </div>

          <div className="borrows-stat">
            <span className="borrows-stat-icon">♡</span>
            <div>
              <p>Books Returned</p>
              <h3>{returnedBooks.length} Books</h3>
            </div>
          </div>
        </div>

        {/* Heading and Search */}
        <div className="borrows-heading-row">
          <div>
            <span className="borrows-eyebrow">
              YOUR READING HISTORY
            </span>

            <h2>Books You're Enjoying</h2>

            <p>
              Keep your borrowed stories close and never miss a return date.
            </p>
          </div>

          <div className="borrows-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Find a book or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Success / Error Message */}
        {message && (
          <p
            style={{
              color: messageType === "success" ? "#315C43" : "#D32F2F",
              fontWeight: "600",
              marginBottom: "20px",
            }}
          >
            {message}
          </p>
        )}

        {/* API Error */}
        {error ? (
          <div className="borrows-empty">
            <h3>Unable to load borrowed books</h3>
            <p>{error}</p>

            <button
              type="button"
              className="borrows-explore-btn"
              onClick={fetchBorrows}
            >
              Try Again
            </button>
          </div>
        ) : filteredBorrows.length > 0 ? (
          <div className="borrows-grid">
            {filteredBorrows.map((book) => {
              const isBorrowed = book.status === "Borrowed";
              const returnDate = getReturnDate(book.borrowedAt);

              return (
                <article className="borrow-card" key={book._id}>
                  <div className="borrow-card-cover">
                    {book.bookImage ? (
                      <img
                        src={book.bookImage}
                        alt={book.bookTitle}
                      />
                    ) : (
                      <div
                        className="book-cover book-cover-one"
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "20px",
                        }}
                      >
                        <strong>{book.bookTitle}</strong>
                      </div>
                    )}

                    <span className="borrow-card-category">
                      {book.bookCategory || "Book"}
                    </span>
                  </div>

                  <div className="borrow-card-info">
                    <div className="borrow-card-title-row">
                      <div>
                        <h3>{book.bookTitle}</h3>
                        <p>{book.bookAuthor}</p>
                      </div>

                      <span
                        className="borrow-status"
                        style={{
                          color: isBorrowed ? "#315C43" : "#777",
                        }}
                      >
                        {book.status}
                      </span>
                    </div>

                    <div className="borrow-dates">
                      <div>
                        <span>Borrowed On</span>
                        <strong>
                          {formatDate(book.borrowedAt)}
                        </strong>
                      </div>

                      <div>
                        <span>
                          {isBorrowed ? "Estimated Return" : "Returned On"}
                        </span>
                        <strong>
                          {isBorrowed
                            ? formatDate(returnDate)
                            : formatDate(book.returnedAt)}
                        </strong>
                      </div>
                    </div>

                    {isBorrowed ? (
                      <button
                        type="button"
                        className="borrow-return-btn"
                        onClick={() => setReturnTarget(book)}
                        disabled={returningId === book._id}
                      >
                        Return Book
                        <span>→</span>
                      </button>
                    ) : (
                      <p
                        style={{
                          color: "#315C43",
                          fontWeight: "600",
                          fontSize: "14px",
                          marginTop: "15px",
                        }}
                      >
                        ✓ Book Returned
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="borrows-empty">
            <span>✧</span>

            <h3>
              {borrows.length === 0
                ? "Your reading shelf is waiting."
                : "No books found."}
            </h3>

            <p>
              {borrows.length === 0
                ? "Discover a new story and bring it home today."
                : "Try another book title or author."}
            </p>

            {borrows.length === 0 && (
              <Link href="/books" className="borrows-explore-btn">
                Discover Books <span>↗</span>
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Return Confirmation Modal */}
      {returnTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151D18] p-8 shadow-2xl text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F0E9] text-[#285C40]">
              <span className="text-3xl">↩</span>
            </div>

            <h2 className="text-2xl font-bold text-[#163D2B] dark:text-[#A8CDB2]">
              Return This Book?
            </h2>

            <p className="mt-3 text-gray-600 dark:text-gray-300">
              Are you sure you want to return this book?
            </p>

            <div className="mt-5 rounded-xl bg-[#E8F0E9] dark:bg-[#23382B] p-4">
              <p className="font-semibold text-[#163D2B] dark:text-white">
                {returnTarget.bookTitle}
              </p>
              <p className="mt-1 text-sm text-[#52745D] dark:text-gray-300">
                You can borrow this book again later.
              </p>
            </div>

            <div className="mt-7 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setReturnTarget(null)}
                disabled={returningId === returnTarget._id}
                className="flex-1 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleReturn(returnTarget._id)}
                disabled={returningId === returnTarget._id}
                className="flex-1 rounded-xl bg-[#285C40] px-5 py-3 font-semibold text-white hover:bg-[#163D2B] disabled:opacity-60 transition"
              >
                {returningId === returnTarget._id
                  ? "Returning..."
                  : "Confirm Return"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
