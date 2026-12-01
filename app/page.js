
"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import Navbar from "./components/Navbar";

import "swiper/css";
import "swiper/css/pagination";

const coverStyles = [
  "book-cover-one",
  "book-cover-two",
  "book-cover-three",
];

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function Home() {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState(false);
  const [swiperInstance, setSwiperInstance] = useState(null);

  // Load the latest 6 books from MongoDB
  useEffect(() => {
    const fetchFeaturedBooks = async () => {
      try {
        const response = await fetch(`${API_URL}/books`);

        if (!response.ok) {
          throw new Error("Failed to load books");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          const booksWithDates = data.some(
            (book) => book.createdAt || book.addedAt || book.dateAdded
          );

          let sortedBooks;

          if (booksWithDates) {
            sortedBooks = [...data].sort((a, b) => {
              const dateA = new Date(
                a.createdAt || a.addedAt || a.dateAdded || 0
              ).getTime();

              const dateB = new Date(
                b.createdAt || b.addedAt || b.dateAdded || 0
              ).getTime();

              return dateB - dateA;
            });
          } else {
            sortedBooks = [...data].reverse();
          }

          setFeaturedBooks(sortedBooks.slice(0, 6));
        }
      } catch (error) {
        console.error("Error loading featured books:", error);
        setBooksError(true);
      } finally {
        setBooksLoading(false);
      }
    };

    fetchFeaturedBooks();
  }, []);

  return (
    <main>
      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="eyebrow">
            <span className="eyebrow-line"></span>
            YOUR PERSONAL READING SPACE
          </span>

          <h1>
            A Little Corner
            <br />
            for Every <span>Reader.</span>
          </h1>

          <p className="hero-description">
            Every book holds a new adventure. Discover stories, explore
            different worlds, and find your next favorite read with BookNook.
          </p>

          <div className="hero-buttons">
            <a href="/books" className="primary-button">
              Explore Books <span>↗</span>
            </a>

            <a href="/register" className="secondary-button">
              Join Our Community
            </a>
          </div>

          <div className="hero-note">
            <span className="note-icon">✦</span>
            <span>A cozy space made for book lovers.</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="image-decoration decoration-one"></div>
          <div className="image-decoration decoration-two"></div>

          <div className="hero-image">
            <div className="image-overlay"></div>

            <div className="image-caption">
              <span>THE JOY OF READING</span>
              <strong>One page at a time.</strong>
            </div>
          </div>

          <div className="floating-note">
            <span className="floating-icon">✧</span>

            <div>
              <strong>Find your next story</strong>
              <small>Your next chapter starts here.</small>
            </div>
          </div>

          <div className="hero-number">01 / 04</div>
        </div>
      </section>

      {/* Highlights */}
      <section className="highlights-section">
        <div className="highlight-item">
          <span className="highlight-icon">✦</span>

          <div>
            <strong>Discover</strong>
            <p>Explore books you'll love</p>
          </div>
        </div>

        <div className="highlight-item">
          <span className="highlight-icon">♡</span>

          <div>
            <strong>Collect</strong>
            <p>Build your own bookshelf</p>
          </div>
        </div>

        <div className="highlight-item">
          <span className="highlight-icon">↗</span>

          <div>
            <strong>Borrow</strong>
            <p>Share the joy of reading</p>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="featured-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-line"></span>
              A WORLD OF STORIES
            </span>

            <h2>
              Explore the <span>Bookshelf.</span>
            </h2>

            <p>Discover the latest additions to our little library.</p>
          </div>

          <a href="/books" className="view-all-link">
            View All Books <span>↗</span>
          </a>
        </div>

        {booksLoading ? (
          <p className="demo-note">Loading our bookshelf...</p>
        ) : booksError ? (
          <p className="demo-note">
            Couldn't load books right now. Please try again later.
          </p>
        ) : featuredBooks.length === 0 ? (
          <p className="demo-note">
            No books have been added yet. Be the first to add a book!
          </p>
        ) : (
          <>
            <div className="featured-swiper-wrapper">
              {/* Previous Arrow */}
              <button
                type="button"
                className="custom-swiper-arrow"
                onClick={() => swiperInstance?.slidePrev()}
                aria-label="Previous books"
              >
                &#10094;
              </button>

              {/* Books Slider */}
              <Swiper
                className="books-swiper"
                modules={[Pagination]}
                onSwiper={setSwiperInstance}
                pagination={{ clickable: true }}
                loop={featuredBooks.length > 3}
                spaceBetween={24}
                slidesPerView={3}
                breakpoints={{
                  0: {
                    slidesPerView: 1,
                    spaceBetween: 16,
                  },
                  650: {
                    slidesPerView: 2,
                    spaceBetween: 20,
                  },
                  1024: {
                    slidesPerView: 3,
                    spaceBetween: 24,
                  },
                }}
              >
                {featuredBooks.map((book, index) => (
                  <SwiperSlide key={book._id || index}>
                    <article className="book-card">
                      <a
                        href={book._id ? `/books/${book._id}` : "/books"}
                        style={{
                          textDecoration: "none",
                          color: "inherit",
                          display: "block",
                        }}
                      >
                        <div
                          className={`book-cover ${
                            coverStyles[index % coverStyles.length]
                          }`}
                          style={{
                            position: "relative",
                            overflow: "hidden",
                          }}
                        >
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
                              <span className="cover-number">
                                {String(index + 1).padStart(2, "0")}
                              </span>

                              <div className="cover-title">
                                {book.title || "UNTITLED BOOK"}
                              </div>

                              <span className="cover-decoration">✳</span>
                            </>
                          )}
                        </div>

                        <div className="book-info">
                          <span className="book-category">
                            {book.category || "Others"}
                          </span>

                          <h3>{book.title || "Untitled Book"}</h3>

                          <p>by {book.author || "Unknown Author"}</p>
                        </div>
                      </a>
                    </article>
                  </SwiperSlide>
                ))}
              </Swiper>

              {/* Next Arrow */}
              <button
                type="button"
                className="custom-swiper-arrow"
                onClick={() => swiperInstance?.slideNext()}
                aria-label="Next books"
              >
                &#10095;
              </button>
            </div>

            <p className="demo-note">
              Showing the latest {featuredBooks.length} books from our library.
            </p>
          </>
        )}
      </section>

      {/* Community Section */}
      <section className="community-section">
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER AWAITS</span>

          <h2>
            Good books. Great stories. <span>One community.</span>
          </h2>

          <p>Become part of our little reading corner.</p>
        </div>

        <a href="/register" className="light-button">
          Join BookNook <span>↗</span>
        </a>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <a href="/" className="brand footer-brand">
          <span className="brand-icon">B.</span>
          <span>BookNook</span>
        </a>

        <p>A little corner for every reader.</p>

        <span className="copyright">
          © {new Date().getFullYear()} BookNook. Made for book lovers.
        </span>
      </footer>
    </main>
  );
}
