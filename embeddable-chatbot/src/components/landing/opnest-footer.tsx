import { Link } from '@tanstack/react-router';

export function OpnestFooter() {
  return (
    <footer id="contact" className="w-full bg-[#f4f5f6] pt-16 pb-4 overflow-hidden relative transition-colors">
      <div className="max-w-6xl mx-auto px-6 sm:px-10 relative z-10 space-y-12">
        
        {/* Main Footer Row (Directly matching Opnest Image 1) */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-start">
          
          {/* Column 1 & 2: Brand, Tagline & Social Icons */}
          <div className="col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-base tracking-tight text-neutral-900">
              <svg
                className="h-5 w-5 text-neutral-900 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
              <span className="font-semibold text-lg tracking-tight text-neutral-900">
                RAG<span className="text-orange-500 font-bold">·</span>VFS
              </span>
            </Link>

            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
              Built for people who believe accuracy should be the default.
            </p>

            {/* Social Icons with soft reflections (Opnest Style) */}
            <div className="flex items-center gap-4 text-neutral-800 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-500 transition-colors text-xs font-semibold"
                title="X"
              >
                𝕏
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-500 transition-colors text-xs font-semibold"
                title="GitHub"
              >
                GitHub
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-500 transition-colors text-xs font-semibold"
                title="Discord"
              >
                Discord
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-500 transition-colors text-xs font-semibold"
                title="Instagram"
              >
                Instagram
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-500 transition-colors text-xs font-semibold"
                title="LinkedIn"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Column 3: Product */}
          <div className="space-y-3 text-xs">
            <span className="font-semibold text-neutral-900 block">
              Product
            </span>
            <ul className="space-y-2.5 text-neutral-500">
              <li>
                <a href="#features" className="hover:text-neutral-900 transition-colors">
                  Features
                </a>
              </li>
              <li>
                <Link to="/knowledge" className="hover:text-neutral-900 transition-colors">
                  Integrations
                </Link>
              </li>
              <li>
                <Link to="/billing" className="hover:text-neutral-900 transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/knowledge" className="hover:text-neutral-900 transition-colors">
                  Roadmap
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources */}
          <div className="space-y-3 text-xs">
            <span className="font-semibold text-neutral-900 block">
              Resources
            </span>
            <ul className="space-y-2.5 text-neutral-500">
              <li>
                <Link to="/docs" className="hover:text-neutral-900 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/docs" className="hover:text-neutral-900 transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/docs" className="hover:text-neutral-900 transition-colors">
                  Help center
                </Link>
              </li>
              <li>
                <Link to="/knowledge" className="hover:text-neutral-900 transition-colors">
                  Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Company */}
          <div className="space-y-3 text-xs">
            <span className="font-semibold text-neutral-900 block">
              Company
            </span>
            <ul className="space-y-2.5 text-neutral-500">
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Career
                </Link>
              </li>
              <li>
                <a href="#contact" className="hover:text-neutral-900 transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Press
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 6: Legal */}
          <div className="space-y-3 text-xs">
            <span className="font-semibold text-neutral-900 block">
              Legal
            </span>
            <ul className="space-y-2.5 text-neutral-500">
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-neutral-900 transition-colors">
                  Security
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright notice - Opnest exact formatting */}
        <div className="text-center text-xs text-neutral-400 pt-4">
          © 2026 RAG-VFS Platform.
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MASSIVE BOTTOM WATERMARK WORDMARK WITH ORANGE SHADE (OPNEST IMAGE 1) */}
      {/* ==================================================================== */}
      <div className="w-full flex justify-center items-center pointer-events-none select-none overflow-hidden -mb-10 sm:-mb-16 md:-mb-24 pt-8">
        <span className="text-[8rem] sm:text-[14rem] md:text-[20rem] font-bold tracking-tighter text-orange-500/20 blur-[2px] leading-none select-none">
          rag-vfs
        </span>
      </div>
    </footer>
  );
}
