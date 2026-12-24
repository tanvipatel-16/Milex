import { Link } from 'react-router-dom';
import { CheckCircle2, Phone, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { COMPANY, SERVICES } from '../config/company';

export default function Services() {
  return (
    <>
      <SEO
        title="Services"
        description="Explore all 7 Milex Construction services: house, godown/warehouse, commercial building construction, RCC & civil work, steel structures, renovation, and turnkey projects with material."
        path="/services"
      />

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Our Capabilities
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Construction Services
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Complete civil and turnkey building solutions tailored for homeowners, businesses, and
            industrial owners across Gujarat.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-12">
          {SERVICES.map((service, index) => {
            const reversed = index % 2 === 1;
            return (
              <article
                key={service.id}
                id={service.id}
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="grid grid-cols-1 items-center lg:grid-cols-2">
                  <div
                    className={`relative aspect-[3/2] w-full overflow-hidden bg-slate-900 ${
                      reversed ? 'lg:order-2' : ''
                    }`}
                  >
                    <img
                      src={service.image}
                      alt={service.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {service.isPlaceholder && (
                      <PlaceholderBadge className="absolute left-3 top-3" />
                    )}
                  </div>

                  <div className={`p-6 sm:p-8 lg:p-10 ${reversed ? 'lg:order-1' : ''}`}>
                    <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                      Service {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {service.description}
                    </p>
                    <ul className="mt-5 space-y-2">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link to="/contact" className="btn-primary">
                        Request Quote
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <a href={COMPANY.phoneHref} className="btn-secondary">
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        {COMPANY.phoneDisplay}
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
