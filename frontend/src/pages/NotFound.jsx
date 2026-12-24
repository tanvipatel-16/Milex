import { Link } from 'react-router-dom';
import { Home, Phone } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY } from '../config/company';

export default function NotFound() {
  return (
    <>
      <SEO
        title="Page Not Found"
        description="The requested page could not be found on Milex Construction."
        noindex
      />
      <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-6xl font-extrabold text-amber-600 sm:text-7xl">404</p>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          The page you are looking for may have been moved, renamed, or does not exist.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <a href={COMPANY.phoneHref} className="btn-secondary">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {COMPANY.phoneDisplay}
          </a>
        </div>
      </section>
    </>
  );
}
