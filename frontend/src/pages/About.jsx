import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, MapPin, Phone, MessageCircle } from 'lucide-react';
import SEO from '../components/SEO';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { COMPANY } from '../config/company';

const PRINCIPLES = [
  'Strict focus on material quality and honest workmanship',
  'Single-point accountability for turnkey with-material projects',
  'Clean communication and milestone-based progress updates',
  'Respect for agreed timelines, budgets, and site safety',
];

export default function About() {
  return (
    <>
      <SEO
        title="About Us"
        description="Learn about Milex Construction, led by Director Riddhesh Patel, delivering quality turnkey construction across Ahmedabad, Gandhinagar, and Himatnagar."
        path="/about"
      />

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">About Us</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            About {COMPANY.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Guided by our promise — <strong className="text-amber-400">{COMPANY.tagline}</strong> —
            we execute residential, godown, and commercial construction projects across Gujarat.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-md">
            <img
              src="/images/about-site.svg"
              alt="Placeholder image representing Milex Construction project planning and quality supervision"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
            <PlaceholderBadge className="absolute left-3 top-3" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Dependable Turnkey Construction Partner
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Based in Gota, Ahmedabad, {COMPANY.name} specializes in complete construction
              solutions — from independent houses and bungalows to heavy-duty godowns, steel
              structures, commercial complexes, RCC civil work, and renovations.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              We understand that building a home or business space is a major investment. That is
              why our turnkey with-material approach brings planning, material procurement, skilled
              labor, and day-to-day site supervision under one responsible roof.
            </p>

            {/* Leadership Card — Riddhesh Patel (Director only) */}
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Leadership
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                {COMPANY.director}
              </h3>
              <p className="text-sm font-semibold text-amber-800">
                {COMPANY.directorTitle}, {COMPANY.name}
              </p>
              <p className="mt-2 text-sm text-slate-700">
                {COMPANY.director} leads client relations, project planning, material standards, and
                timely handover coordination across every active site in Ahmedabad, Gandhinagar, and
                Himatnagar.
              </p>
            </div>
          </div>
        </div>

        {/* Quality Principle */}
        <div className="mt-16 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Our Quality Principle
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900">“{COMPANY.tagline}”</h2>
            </div>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Every foundation we pour, wall we raise, and shed we erect carries our name. Quality
            for us is not a slogan — it is measured in durable materials, accurate execution,
            proper curing, clean finishing, and honest commitments.
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRINCIPLES.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3.5 text-sm font-medium text-slate-800"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
              <MapPin className="h-4 w-4 text-amber-600" aria-hidden="true" />
              {COMPANY.serviceAreas.join(' • ')}
            </span>
            <div className="ml-auto flex flex-wrap gap-3">
              <a href={COMPANY.phoneHref} className="btn-primary">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call Us
              </a>
              <a
                href={COMPANY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
              <Link to="/contact" className="btn-secondary">
                Send Inquiry
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
