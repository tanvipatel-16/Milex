import { Link } from 'react-router-dom';
import {
  Phone,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  PackageCheck,
  Clock,
  MapPin,
  Building2,
} from 'lucide-react';
import SEO from '../components/SEO';
import InquiryForm from '../components/InquiryForm';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { COMPANY, SERVICES, WHY_CHOOSE_US } from '../config/company';

const WHY_ICONS = [ShieldCheck, PackageCheck, Clock];

export default function Home() {
  return (
    <>
      <SEO
        title="We Make a Quality — Turnkey Construction in Gujarat"
        description="Milex Construction provides turnkey house, godown, warehouse, and commercial building construction with material included across Ahmedabad, Gandhinagar, and Himatnagar."
        path="/"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <img
          src="/images/hero-construction.svg"
          alt="Placeholder construction site banner for Milex Construction"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/40">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                Turnkey Construction • Gujarat
              </span>
              <PlaceholderBadge />
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {COMPANY.name}
            </h1>
            <p className="mt-3 text-xl font-bold text-amber-400 sm:text-2xl">
              {COMPANY.tagline}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              Reliable house, godown, warehouse, and commercial building construction with
              material included across Ahmedabad, Gandhinagar, and Himatnagar.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={COMPANY.phoneHref} className="btn-primary text-base">
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call {COMPANY.phoneDisplay}
              </a>
              <a
                href={COMPANY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                WhatsApp Us
              </a>
              <Link
                to="/gallery"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-500 bg-slate-800/70 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                View Projects
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Why Choose Milex Construction
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Built on Trust, Material Quality &amp; Timely Delivery
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WHY_CHOOSE_US.map((item, idx) => {
            const Icon = WHY_ICONS[idx];
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services Summary */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                What We Build
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Our Construction Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800"
            >
              Explore all 7 services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                to={`/services#${service.id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition hover:border-amber-400 hover:bg-white hover:shadow-md"
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-slate-900">
                  <img
                    src={service.image}
                    alt={service.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {service.isPlaceholder && <PlaceholderBadge className="absolute left-2.5 top-2.5" />}
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-700">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{service.shortDesc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Service Areas
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Serving Key Cities Across Gujarat
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300">
              Headquartered in Gota, Ahmedabad, our team executes residential, industrial, and
              commercial projects across these regions.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {COMPANY.serviceAreas.map((city) => (
              <div
                key={city}
                className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-slate-800 px-6 py-5 text-lg font-bold text-white"
              >
                <MapPin className="h-5 w-5 text-amber-400" aria-hidden="true" />
                {city}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form on Home */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8" id="inquiry">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Get Started
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Planning a New Build or Renovation?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Send us your site details and project type. {COMPANY.directorTitle}{' '}
              <strong className="text-slate-900">{COMPANY.director}</strong> and our team will
              connect with you to discuss scope, material specifications, and timeline.
            </p>
            <div className="mt-6 space-y-3 text-sm">
              <a
                href={COMPANY.phoneHref}
                className="flex items-center gap-2.5 font-semibold text-slate-900 hover:text-amber-700"
              >
                <Phone className="h-4 w-4 text-amber-600" aria-hidden="true" />
                {COMPANY.phoneDisplay}
              </a>
              <a
                href={COMPANY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 font-semibold text-green-700 hover:text-green-800"
              >
                <MessageCircle className="h-4 w-4 text-green-600" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm compact />
          </div>
        </div>
      </section>
    </>
  );
}
