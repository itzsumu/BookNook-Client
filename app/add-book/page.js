
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import Navbar from "../components/Navbar";

export default function AddBookPage() {
  const [imageFile, setImageFile] = useState(null);
  const [imageName, setImageName] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");

  const [category, setCategory] = useState("Fiction");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const { data: session, isPending } = authClient.useSession();

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImageName(file.name);
    setImagePreview(URL.createObjectURL(file));
    setImageUrlInput("");
    setMessage("");
  };

  const handleImageUrlChange = (e) => {
    setImageUrlInput(e.target.value);

    if (e.target.value.trim()) {
      setImageFile(null);
      setImageName("");
      setImagePreview("");
    }
  };

  const uploadImageToImgBB = async (file) => {
    const base64Image = await new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;

        if (typeof result !== "string") {
          reject(new Error("Could not read the selected image."));
          return;
        }

        resolve(result.split(",")[1]);
      };

      reader.onerror = () => {
        reject(new Error("Failed to read image."));
      };

      reader.readAsDataURL(file);
    });

    const response = await apiFetch("/upload-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: base64Image,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Image upload failed.");
    }

    return result.imageUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!session?.user) {
      setMessage("Please log in before adding a book.");
      setMessageType("error");
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    const totalCopies = Number(formData.get("totalCopies"));

    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      setMessage("Please enter a valid number of copies.");
      setMessageType("error");
      return;
    }

    try {
      setIsSubmitting(true);

      let finalImageUrl = "";

      // Upload selected image to ImgBB.
      if (imageFile) {
        setMessage("Uploading image...");
        setMessageType("success");

        finalImageUrl = await uploadImageToImgBB(imageFile);
      } else if (imageUrlInput.trim()) {
        // Use the directly provided image URL.
        try {
          const parsedUrl = new URL(imageUrlInput.trim());

          if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error();
          }

          finalImageUrl = parsedUrl.href;
        } catch {
          throw new Error("Please enter a valid image URL.");
        }
      }

      const bookData = {
        title: formData.get("title").trim(),
        author: formData.get("author").trim(),
        category,
        description: formData.get("description").trim(),
        imageUrl: finalImageUrl,
        totalCopies,
        userName: session.user.name || "",
        userEmail: session.user.email || "",
      };

      setMessage("Saving your book...");
      setMessageType("success");

      const response = await apiFetch("/books", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add book.");
      }

      setMessage("Your book has been added successfully!");
      setMessageType("success");

      form.reset();
      setCategory("Fiction");
      setImageFile(null);
      setImageName("");
      setImageUrlInput("");

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }

      setImagePreview("");
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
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
            GROW OUR LITTLE LIBRARY
          </span>

          <h1>
            Every Book Has
            <br />
            a Story to <span>Share.</span>
          </h1>

          <p>
            Have a book worth sharing? Add it to our collection and
            let another reader discover a new favorite.
          </p>

          <div className="add-book-note">
            <span>✳</span>
            <div>
              <strong>Share a little knowledge.</strong>
              <p>Make room for another wonderful story.</p>
            </div>
          </div>
        </div>

        <div className="add-book-decoration">
          <div className="decoration-circle"></div>
          <div className="decoration-book">
            <span>BOOKNOOK</span>
            <strong>Stories<br />worth<br />sharing.</strong>
            <small>✳ &nbsp; A NEW CHAPTER</small>
          </div>
          <span className="decoration-star star-one">✳</span>
          <span className="decoration-star star-two">✧</span>
          <span className="decoration-caption">A COMMUNITY OF READERS</span>
        </div>
      </section>

      <section className="add-book-form-section">
        <div className="form-heading">
          <div>
            <span className="eyebrow">BOOK CONTRIBUTION</span>
            <h2>Tell us about your book.</h2>
            <p>Fill in the details below to introduce your book to the community.</p>
          </div>
          <span className="form-step">01 <span>/ 01</span></span>
        </div>

        <form className="add-book-form" onSubmit={handleSubmit}>
          <div className="form-section-label">
            <span>01</span>
            <div>
              <h3>Book Information</h3>
              <p>Start with the essential details.</p>
            </div>
          </div>

          <div className="form-fields-grid">
            <div className="form-field full-width">
              <label htmlFor="book-title">Book Title <span>*</span></label>
              <input
                id="book-title"
                name="title"
                type="text"
                placeholder="e.g. The Alchemist"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="book-author">Author Name <span>*</span></label>
              <input
                id="book-author"
                name="author"
                type="text"
                placeholder="Enter author's name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="book-category">Category <span>*</span></label>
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
              <label htmlFor="book-description">Book Description <span>*</span></label>
              <textarea
                id="book-description"
                name="description"
                rows="5"
                placeholder="Tell readers a little about this book..."
                required
              ></textarea>
              <span className="field-hint">
                A short introduction helps readers discover your book.
              </span>
            </div>
          </div>

          <div className="form-divider"></div>

          <div className="form-section-label">
            <span>02</span>
            <div>
              <h3>Cover & Availability</h3>
              <p>Add a cover image and the number of available copies.</p>
            </div>
          </div>

          <div className="form-fields-grid">
            <div className="form-field full-width">
              <label>Book Cover Image</label>

              <label className="image-upload-area" htmlFor="book-image">
                <input
                  id="book-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isSubmitting}
                />

                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Selected book cover preview"
                    style={{
                      width: "130px",
                      height: "170px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      marginBottom: "12px",
                    }}
                  />
                ) : (
                  <span className="upload-icon">↑</span>
                )}

                <strong>{imageName || "Choose a book cover image"}</strong>

                <small>
                  {imageName
                    ? "Image selected successfully"
                    : "Tap or click to browse your device"}
                </small>

                <span className="upload-format">
                  Select an image from your computer or phone gallery
                </span>
              </label>

              <div style={{ marginTop: "18px" }}>
                <label htmlFor="book-image-url">
                  Or paste an image URL
                </label>

                <input
                  id="book-image-url"
                  type="url"
                  placeholder="https://example.com/book-cover.jpg"
                  value={imageUrlInput}
                  onChange={handleImageUrlChange}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="book-copies">Total Copies <span>*</span></label>
              <input
                id="book-copies"
                name="totalCopies"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 5"
                required
              />
            </div>
          </div>

          <div className="form-divider"></div>

          <div className="form-submit-area">
            <p>
              <span>✳</span> Every contribution makes our library a little bigger.
            </p>

            {message && (
              <p
                role="status"
                style={{
                  color: messageType === "success" ? "#287447" : "#B42318",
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
              disabled={isSubmitting || isPending}
            >
              {isSubmitting ? "Please wait..." : "Add to BookNook"}
              {!isSubmitting && <span>↗</span>}
            </button>
          </div>
        </form>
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
