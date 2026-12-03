
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-white dark:bg-[#0E0C0D]">
      <h1 className="text-8xl font-bold text-[#7B1E34] dark:text-[#E0607A]">
        404
      </h1>

      <h2 className="text-2xl font-semibold mt-4 text-gray-800 dark:text-white">
        Oops! Page Not Found
      </h2>

      <p className="mt-3 text-gray-500 dark:text-gray-400 max-w-md">
        The page you are looking for doesn't exist or may have been moved.
      </p>

      <Link
        href="/"
        className="mt-7 px-7 py-3 rounded-lg bg-[#7B1E34] text-white font-semibold hover:bg-[#64172A] transition"
      >
        Back to Home
      </Link>
    </main>
  );
}
