import { Link } from "react-router-dom";
import testcrackLogo from "@/assets/testcrack-logo.svg";

/**
 * Shown for any address the app does not know.
 *
 * It says only what is true: the page was not found. It must not describe the
 * product's status ("in development", "coming soon") — a visitor who mistypes
 * an address should not be told the whole product is unfinished.
 */
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-brand-bg px-6 font-plex text-brand-text antialiased">
    <div className="w-full max-w-md border border-brand-line bg-white p-10 text-center">
      <img src={testcrackLogo} alt="TestCrack" className="mx-auto mb-8 h-10 w-10 object-contain" />

      <p className="font-jetbrains text-[11px] uppercase tracking-[0.18em] text-brand-teal">
        Error 404
      </p>
      <h1 className="mt-3 font-manrope text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] text-brand-ink">
        Page not found
      </h1>
      <p className="mt-4 text-[15px] leading-[1.7] text-brand-text-mute">
        The page you were looking for does not exist or has moved.
      </p>

      <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/"
          className="rounded-md bg-brand-teal px-6 py-3 text-[14.5px] font-semibold text-white transition-colors duration-150 hover:bg-brand-teal-dark"
        >
          Back to TestCrack
        </Link>
        <Link
          to="/login"
          className="rounded-md border border-brand-line px-6 py-3 text-[14.5px] font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-teal hover:text-brand-teal"
        >
          Login
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
