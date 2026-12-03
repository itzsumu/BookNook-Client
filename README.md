# BookNook – Online Library Management System

BookNook is a modern online library management platform built to make book discovery, borrowing, and library management easier. Users can explore available books, add their own books, manage their listings, and borrow books through an interactive web interface.

## Live Demo

[Visit BookNook – Online Library Management System](https://booknook-client-raz1.onrender.com)

## Features

- **User Authentication:** Register and log in using email and password or Google authentication.
- **User Profile:** View and manage personal profile information.
- **Browse Books:** Explore available books in the library.
- **Add Books:** Add new books with details and cover images.
- **My Books:** View, edit, and delete books added by the logged-in user.
- **Borrow Books:** Borrow available books and manage borrowing records.
- **My Borrows:** View borrowed books and return them.
- **Featured Books:** Discover selected books on the homepage.
- **New Arrivals:** Display recently added books.
- **Dark/Light Mode:** Switch between dark and light themes.
- **Responsive Design:** User-friendly interface across desktop, tablet, and mobile devices.

## Technologies Used

- Next.js
- React.js
- JavaScript
- Tailwind CSS
- Better Auth
- MongoDB
- Express.js (Backend API)
- Google OAuth
- ImgBB (Image Hosting)
- Swiper.js

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/itzsumu/BookNook-Client.git
   ```

2. Navigate to the project directory:

   ```bash
   cd BookNook-Client
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the project root and configure the required environment variables.

### Environment Variables

Add the following variables to `.env.local`:

```env
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

NEXT_PUBLIC_API_URL=http://localhost:5000
```

Replace the placeholder values with your own credentials. Never upload `.env.local` or expose secret keys publicly.

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```text
client/
├── app/
│   ├── login/
│   ├── register/
│   ├── profile/
│   ├── add-book/
│   ├── all-books/
│   ├── my-books/
│   ├── my-borrows/
│   ├── components/
│   ├── layout.js
│   └── page.js
├── lib/
├── public/
├── package.json
└── README.md
```

## Backend Repository

The Express.js backend and MongoDB API are maintained in a separate repository:

[BookNook Server – GitHub](https://github.com/itzsumu/BookNook-Server)

## Author

**Sumaiya Islam Rouja**

GitHub: [itzsumu](https://github.com/itzsumu)

---

Developed as an academic project for an online library management system.