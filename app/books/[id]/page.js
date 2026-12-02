
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";

const coverStyles = [
  "book-cover-one",
  "book-cover-two",
  "book-cover-three",
];

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BookDetailsPage() {
  const params = useParams();
  const bookId = params.id;

  const { data: session, isPending } = authClient.useSession();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [borrowMessage, setBorrowMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const fetchBook = async () => {
    try {
      const response = await fetch(`${API_URL}/books/${bookId}`);

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "Book not found."
            : "Failed to load book details."
        );
      }

      const data = await response.json();
      setBook(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  useEffect(() => {
    if (!bookId) return;

    const loadBook = async () => {
      try {
        setLoading(true);
        setError("");
        await fetchBook();
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [bookId]);

  const handleBorrow = async () => {
    if (!session?.user || !book) return;

    try {
      setBorrowing(true);
      setBorrowMessage("");

      const response = await apiFetch("/borrows", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    bookId: book._id,
  }),
});

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to borrow this book.");
      }

      setShowBorrowModal(false);
      setMessageType("success");
      setBorrowMessage("Book borrowed successfully!");

      await fetchBook();
    } catch (err) {
      setMessageType("error");
      setBorrowMessage(err.message || "Something went wrong.");
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <main className="details-not-found">
        <h1>Loading Book...</h1>
        <p>Please wait while we fetch the book details.</p>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="details-not-found">
        <h1>Book Not Found</h1>
        <p>{error || "Sorry, we couldn't find the book you're looking for."}</p>
        <Link href="/books">Back to All Books</Link>
      </main>
    );
  }

  const coverIndex =
    Number(book._id?.slice(-1) || 0) % coverStyles.length;

  const isOutOfStock = Number(book.availableCopies) <= 0;

  return (
    <main>
      {/* Reusable Navbar */}
      <Navbar />

      {/* Breadcrumb */}
      <div className="details-breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/books">All Books</Link>
        <span>/</span>
        <span>{book.title}</span>
      </div>

      {/* Book Details */}
      <section className="book-details-section">
        <div className="details-cover">
          {book.imageUrl ? (
            <img
              src={book.imageUrl}
              alt={book.title}
              className="book-cover"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div className={`book-cover ${coverStyles[coverIndex]}`}>
              <span className="cover-number">
                {String(book._id).slice(-2).toUpperCase()}
              </span>

              <div className="cover-title">
                {book.title.toUpperCase()}
              </div>

              <span className="cover-decoration">✳</span>
            </div>
          )}
        </div>

        <div className="details-content">
          <span className="book-category">{book.category}</span>

          <h1>{book.title}</h1>

          <p className="details-author">by {book.author}</p>

          <div className="details-divider"></div>

          <h3>About this book</h3>

          <p className="details-description">
            {book.description}
          </p>

          <div className="copies-info">
            <span>Available Copies</span>
            <strong
              style={{
                color: isOutOfStock ? "#B54747" : "#315C43",
              }}
            >
              {book.availableCopies}
            </strong>
          </div>

          {borrowMessage && (
            <p
              role="status"
              style={{
                color: messageType === "success" ? "#315C43" : "#B54747",
                marginBottom: "14px",
                fontWeight: "600",
              }}
            >
              {borrowMessage}
            </p>
          )}

          {isOutOfStock ? (
            <p
              style={{
                color: "#D32F2F",
                fontWeight: "700",
                fontSize: "16px",
                marginBottom: "20px",
              }}
            >
              Out of Stock
            </p>
          ) : isPending ? (
            <button
              type="button"
              className="primary-button details-borrow-button"
              disabled
            >
              Checking Account...
            </button>
          ) : session?.user ? (
            <button
              type="button"
              className="primary-button details-borrow-button"
              onClick={() => {
                setBorrowMessage("");
                setShowBorrowModal(true);
              }}
            >
              Borrow This Book <span>↗</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="primary-button details-borrow-button"
            >
              Log in to Borrow <span>↗</span>
            </Link>
          )}

          <Link href="/books" className="back-books-link">
            ← Back to All Books
          </Link>
        </div>
      </section>

      {/* Borrow Confirmation Modal */}
      {showBorrowModal && (
        <div
          onClick={() => !borrowing && setShowBorrowModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="borrow-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#FFFDF8",
              color: "#292820",
              padding: "32px",
              width: "100%",
              maxWidth: "430px",
              borderRadius: "12px",
              textAlign: "center",
              boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
            }}
          >
            <h2
              id="borrow-modal-title"
              style={{
                fontFamily: "Playfair Display, serif",
                fontSize: "25px",
                marginBottom: "12px",
              }}
            >
              Borrow This Book?
            </h2>

            <p style={{ lineHeight: "1.7", marginBottom: "12px" }}>
              Are you sure you want to borrow{" "}
              <strong>{book.title}</strong>?
            </p>

            <p
              style={{
                fontSize: "14px",
                color: "#777",
                marginBottom: "25px",
              }}
            >
              Available copies: {book.availableCopies}
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => setShowBorrowModal(false)}
                disabled={borrowing}
                style={{
                  padding: "12px 22px",
                  border: "1px solid #D8D0C3",
                  background: "transparent",
                  color: "#292820",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleBorrow}
                disabled={borrowing}
                style={{
                  padding: "12px 22px",
                  border: "none",
                  background: "#315C43",
                  color: "#FFFFFF",
                  borderRadius: "6px",
                  cursor: borrowing ? "not-allowed" : "pointer",
                  opacity: borrowing ? 0.7 : 1,
                }}
              >
                {borrowing ? "Borrowing..." : "Confirm Borrow"}
              </button>
            </div>
          </div>
        </div>
      )}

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
