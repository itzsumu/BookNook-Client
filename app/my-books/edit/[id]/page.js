
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import Navbar from "../../../components/Navbar";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      resolve(typeof result === "string" ? result.split(",")[1] : "");
    };

    reader.onerror = () => reject(new Error("Failed to read image."));
    reader.readAsDataURL(file);
  });
};

export default function EditBookPage() {
  const params = useParams();

  const { data: session, isPending } = authClient.useSession();

  const [book, setBook] = useState(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Fiction");
  const [description, setDescription] = useState("");
  const [totalCopies, setTotalCopies] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (isPending || !params.id) return;

    if (!session?.user?.email) {
      setLoading(false);
      return;
    }

    const fetchBook = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${API_URL}/books/${params.id}`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Book not found.");
        }

        if (
          data.userEmail?.toLowerCase() !==
          session.user.email.toLowerCase()
        ) {
          throw new Error("You are not allowed to edit this book.");
        }

        setBook(data);
        setTitle(data.title || "");
        setAuthor(data.author || "");
        setCategory(data.category || "Fiction");
        setDescription(data.description || "");
        setTotalCopies(data.totalCopies ?? "");
      } catch (error) {
        setMessage(error.message || "Failed to load book.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [params.id, session, isPending]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImageFile(file);
    setImageName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!session?.user || !book) {
      setMessage("Please log in to edit your book.");
      setMessageType("error");
      return;
    }

    const updatedBook = {
      title: title.trim(),
      author: author.trim(),
      category,
      description: description.trim(),
      imageUrl: book.imageUrl || "",
      totalCopies: Number(totalCopies),
    };

    if (
      !updatedBook.title ||
      !updatedBook.author ||
      !updatedBook.description ||
      !Number.isInteger(updatedBook.totalCopies) ||
      updatedBook.totalCopies < 1
    ) {
      setMessage("Please enter valid book information.");
      setMessageType("error");
      return;
    }

    try {
      setIsSubmitting(true);

      // Upload a newly selected image to ImgBB
      if (imageFile) {
        setMessage("Uploading new book cover...");

        const base64Image = await fileToBase64(imageFile);

        const uploadResponse = await apiFetch("/upload-image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: base64Image,
          }),
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.imageUrl) {
          throw new Error(
            uploadResult.message || "Failed to upload the new image."
          );
        }

        updatedBook.imageUrl = uploadResult.imageUrl;
      }

      // Update book information in MongoDB
      const response = await apiFetch(`/books/${params.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedBook),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update book.");
      }

      setMessage("Your book has been updated successfully!");
      setMessageType("success");

      setImageFile(null);
      setImageName("");

      // Fetch updated book details
      const updatedResponse = await fetch(
        `${API_URL}/books/${params.id}`
      );

      if (updatedResponse.ok) {
        const updatedData = await updatedResponse.json();

        setBook(updatedData);
        setTitle(updatedData.title || "");
        setAuthor(updatedData.author || "");
        setCategory(updatedData.category || "Fiction");
        setDescription(updatedData.description || "");
        setTotalCopies(updatedData.totalCopies ?? "");
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="add-book-page">
      <Navbar />

      <section className="add-book-hero">
        <div className="add-book-intro">
          <span className="eyebrow">
            <span className="eyebrow-line"></span>
            UPDATE YOUR COLLECTION
          </span>

          <h1>
            Every Story
            <br />
            Can <span>Grow.</span>
          </h1>

          <p>
            Make changes to your book details and keep your
            contribution to our little library up to date.
          </p>

          <div className="add-book-note">
            <span>✳</span>
            <div>
              <strong>A little update goes a long way.</strong>
              <p>Keep your book information accurate.</p>
            </div>
          </div>
        </div>

        <div className="add-book-decoration">
          <div className="decoration-circle"></div>

          <div className="decoration-book">
            <span>BOOKNOOK</span>
            <strong>
              Stories
              <br />
              worth
              <br />
              keeping.
            </strong>
            <small>✳ &nbsp; A NEW CHAPTER</small>
          </div>

          <span className="decoration-star star-one">✳</span>
          <span className="decoration-star star-two">✧</span>
          <span className="decoration-caption">
            YOUR PERSONAL COLLECTION
          </span>
        </div>
      </section>

      <section className="add-book-form-section">
        <div className="form-heading">
          <div>
            <span className="eyebrow">BOOK CONTRIBUTION</span>
            <h2>Edit your book details.</h2>
            <p>Update the information you want to change.</p>
          </div>

          <span className="form-step">
            01 <span>/ 01</span>
          </span>
        </div>

        {loading ? (
          <div className="my-books-empty">
            <h3>Loading book details...</h3>
            <p>Please wait a moment.</p>
          </div>
        ) : !session?.user ? (
          <div className="my-books-empty">
            <h3>Please log in</h3>
            <p>You need to log in to edit your book.</p>
            <Link href="/login" className="my-books-add-btn">
              Log In
            </Link>
          </div>
        ) : !book ? (
          <div className="my-books-empty">
            <h3>Unable to open this book</h3>
            <p>{message || "The book could not be found."}</p>
            <Link href="/my-books" className="my-books-add-btn">
              Back to My Books
            </Link>
          </div>
        ) : (
          <form className="add-book-form" onSubmit={handleSubmit}>
            <div className="form-section-label">
              <span>01</span>
              <div>
                <h3>Book Information</h3>
                <p>Update the essential details.</p>
              </div>
            </div>

            <div className="form-fields-grid">
              <div className="form-field full-width">
                <label htmlFor="book-title">
                  Book Title <span>*</span>
                </label>

                <input
                  id="book-title"
                  name="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="book-author">
                  Author Name <span>*</span>
                </label>

                <input
                  id="book-author"
                  name="author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="book-category">
                  Category <span>*</span>
                </label>

                <select
                  id="book-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option>Fiction</option>
                  <option>Science</option>
                  <option>History</option>
                  <option>Kids</option>
                  <option>Others</option>
                </select>
              </div>

              <div className="form-field full-width">
                <label htmlFor="book-description">
                  Book Description <span>*</span>
                </label>

                <textarea
                  id="book-description"
                  name="description"
                  rows="5"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />

                <span className="field-hint">
                  Update the introduction for your readers.
                </span>
              </div>
            </div>

            <div className="form-divider"></div>

            <div className="form-section-label">
              <span>02</span>
              <div>
                <h3>Cover & Availability</h3>
                <p>Manage your book cover and total copies.</p>
              </div>
            </div>

            <div className="form-fields-grid">
              <div className="form-field full-width">
                <label>Book Cover Image</label>

                <label
                  className="image-upload-area"
                  htmlFor="book-image"
                >
                  <input
                    id="book-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  <span className="upload-icon">↑</span>

                  <strong>
                    {imageName ||
                      (book.imageUrl
                        ? "Existing cover image saved"
                        : "No cover image uploaded")}
                  </strong>

                  <small>
                    {imageName
                      ? "New image selected. It will replace the existing cover when saved."
                      : "Choose a new image to replace the existing cover."}
                  </small>

                  <span className="upload-format">
                    JPG, PNG or WEBP
                  </span>
                </label>
              </div>

              <div className="form-field">
                <label htmlFor="book-copies">
                  Total Copies <span>*</span>
                </label>

                <input
                  id="book-copies"
                  name="totalCopies"
                  type="number"
                  min="1"
                  step="1"
                  value={totalCopies}
                  onChange={(e) => setTotalCopies(e.target.value)}
                  required
                />

                <span className="field-hint">
                  Currently available: {book.availableCopies}
                </span>
              </div>
            </div>

            <div className="form-divider"></div>

            <div className="form-submit-area">
              <p>
                <span>✳</span> Keep your collection up to date.
              </p>

              {message && (
                <p
                  role="status"
                  style={{
                    color:
                      messageType === "success"
                        ? "#287447"
                        : messageType === "error"
                        ? "#B42318"
                        : "#315C43",
                    marginTop: "12px",
                    fontWeight: "600",
                  }}
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="primary-button add-book-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving Changes..." : "Save Changes"}
                {!isSubmitting && <span>↗</span>}
              </button>

              <Link
                href="/my-books"
                className="back-books-link"
                style={{ display: "inline-block", marginTop: "18px" }}
              >
                ← Back to My Books
              </Link>
            </div>
          </form>
        )}
      </section>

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
