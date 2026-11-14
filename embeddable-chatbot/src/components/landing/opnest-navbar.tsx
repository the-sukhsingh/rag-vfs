import { Link } from '@tanstack/react-router';

export function OpnestNavbar() {
  return (
    <header className="w-full bg-[#f4f5f6] py-5 px-6 sm:px-10 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Left: Geometric Logo + Wordmark matching Image 1 */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-bold text-lg tracking-tight text-neutral-900 hover:opacity-85 transition-opacity"
        >
          {/* Opnest 4-point geometric star mark */}
          <svg
            className="h-6 w-6 text-neutral-900 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
          </svg>
          <span className="font-semibold text-xl tracking-tight text-neutral-900">
            RAG<span className="text-orange-500 font-bold">·</span>VFS
          </span>
        </Link>

        {/* Center Navigation Links - Opnest exact style */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-neutral-600">
          <Link
            to="/docs"
            className="hover:text-neutral-900 transition-colors"
          >
            Document
          </Link>
          <Link
            to="/knowledge"
            className="hover:text-neutral-900 transition-colors"
          >
            Resources
          </Link>
          <a
            href="#features"
            className="hover:text-neutral-900 transition-colors"
          >
            Customers
          </a>
          <Link
            to="/billing"
            className="hover:text-neutral-900 transition-colors"
          >
            Pricing
          </Link>
          <Link
            to="/knowledge"
            className="hover:text-neutral-900 transition-colors"
          >
            Latest
          </Link>
          <a
            href="#contact"
            className="hover:text-neutral-900 transition-colors"
          >
            Contact
          </a>
        </nav>

        {/* Right Action Links */}
        <div className="flex items-center gap-5 text-xs font-medium">
          <Link
            to="/knowledge"
            className="text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            Log in
          </Link>
          <Link
            to="/knowledge"
            className="rounded-full border border-neutral-300 bg-white/60 hover:bg-white px-4 py-1.5 text-xs text-neutral-900 font-medium transition-colors shadow-2xs"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
