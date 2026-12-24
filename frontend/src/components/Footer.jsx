import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, HardHat, MessageCircle } from 'lucide-react';
import { COMPANY } from '../config/company';

// NOTE: Admin route (/admin) is intentionally excluded from footer links.
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
                <HardHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-extrabold tracking-tight">{COMPANY.name}</p>
                <p className="text-xs font-medium text-amber-400">{COMPANY.tagline}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Turnkey residential, godown, and commercial construction across{' '}
              {COMPANY.serviceAreas.join(', ')}.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              {COMPANY.directorTitle}: <span className="font-semibold text-slate-200">{COMPANY.director}</span>
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-amber-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-amber-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-amber-400">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-amber-400">
                  Gallery / Projects
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-amber-400">
                  Contact &amp; Inquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Areas */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Areas Served</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              {COMPANY.serviceAreas.map((area) => (
                <li key={area}>{area}, Gujarat</li>
              ))}
            </ul>
            <div className="mt-5">
              <a
                href={COMPANY.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-slate-200 hover:text-amber-400"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                {COMPANY.instagramHandle}
              </a>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <a href={COMPANY.phoneHref} className="hover:text-amber-400">
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" aria-hidden="true" />
                <a
                  href={COMPANY.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-400"
                >
                  WhatsApp Chat
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <a href={COMPANY.emailHref} className="break-all hover:text-amber-400">
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <span className="text-slate-400">{COMPANY.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {year} {COMPANY.name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="hover:text-amber-400">
              Terms &amp; Conditions
            </Link>
            <Link to="/privacy" className="hover:text-amber-400">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
