import { Phone, MessageCircle, Mail, MapPin, Instagram, ExternalLink } from 'lucide-react';
import SEO from '../components/SEO';
import InquiryForm from '../components/InquiryForm';
import { COMPANY } from '../config/company';

export default function Contact() {
  return (
    <>
      <SEO
        title="Contact Us"
        description="Contact Milex Construction in Gota, Ahmedabad. Call or WhatsApp +91 93282 00266, email infomilexconstruction@gmail.com, or submit an online inquiry."
        path="/contact"
      />

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Get in Touch
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Contact {COMPANY.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Reach out directly for residential, godown, warehouse, commercial, steel structure, or
            turnkey construction inquiries across {COMPANY.serviceAreas.join(', ')}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Cards */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-slate-900">Contact Details</h2>
              <p className="mt-1 text-sm text-slate-600">
                {COMPANY.directorTitle}: <strong className="text-slate-900">{COMPANY.director}</strong>
              </p>

              <ul className="mt-6 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Phone</p>
                    <a
                      href={COMPANY.phoneHref}
                      className="text-slate-600 hover:text-amber-700"
                    >
                      {COMPANY.phoneDisplay}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">WhatsApp</p>
                    <a
                      href={COMPANY.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-700 hover:underline"
                    >
                      Chat on WhatsApp ({COMPANY.phoneDisplay})
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Email</p>
                    <a
                      href={COMPANY.emailHref}
                      className="break-all text-slate-600 hover:text-amber-700"
                    >
                      {COMPANY.email}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Office Address</p>
                    <p className="text-slate-600">{COMPANY.address}</p>
                    <a
                      href={COMPANY.mapsExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                    >
                      Open in Google Maps
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-pink-700">
                    <Instagram className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Instagram</p>
                    <a
                      href={COMPANY.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-600 hover:text-pink-700"
                    >
                      {COMPANY.instagramHandle}
                    </a>
                  </div>
                </li>
              </ul>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <a href={COMPANY.phoneHref} className="btn-primary w-full">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Now
                </a>
                <a
                  href={COMPANY.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp w-full"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7">
            <InquiryForm
              heading="Send Us a Project Inquiry"
              subtext="Fill in the form below with your 10-digit mobile number and project location."
            />
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-900">Find Us on the Map</h2>
            <p className="text-xs text-slate-600">{COMPANY.address}</p>
          </div>
          <div className="aspect-[16/9] max-h-[420px] w-full">
            <iframe
              title="Milex Construction Office Location — G.M. Business Hub, Gota, Ahmedabad"
              src={COMPANY.mapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
