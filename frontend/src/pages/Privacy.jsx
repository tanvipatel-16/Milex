import SEO from '../components/SEO';
import { COMPANY } from '../config/company';

export default function Privacy() {
  return (
    <>
      <SEO
        title="Privacy Policy"
        description="Privacy Policy explaining how Milex Construction collects, stores, protects, and uses inquiry data submitted via its website."
        path="/privacy"
      />

      <section className="bg-slate-900 py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Policy</h1>
          <p className="mt-2 text-sm text-slate-300">Last updated: December 2026</p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6 sm:text-base">
        <section>
          <h2 className="text-xl font-bold text-slate-900">1. Overview</h2>
          <p className="mt-2">
            {COMPANY.name} values your privacy. This Privacy Policy describes how we collect, use,
            store, and protect personal information submitted through our website in line with
            applicable Indian data protection laws.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">2. Information We Collect</h2>
          <p className="mt-2">When you submit an inquiry form, we collect:</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Full name</li>
            <li>10-digit mobile number</li>
            <li>Selected type of construction work</li>
            <li>Site location</li>
            <li>Optional message or project details</li>
            <li>Basic request metadata (timestamp and IP address strictly for spam/rate-limit protection)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">3. How We Use Inquiry Data</h2>
          <p className="mt-2">Your inquiry information is used solely to:</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Respond to your request for consultation, site visit, or estimate</li>
            <li>Communicate with you via phone call, WhatsApp, or email regarding your project</li>
            <li>Maintain internal follow-up records and protect our form from automated abuse</li>
          </ul>
          <p className="mt-2">
            We <strong>do not sell, rent, or trade</strong> your personal contact information to
            third-party marketers.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">4. Cookies &amp; Security</h2>
          <p className="mt-2">
            Public visitors can browse our website without creating an account. Essential HttpOnly
            session and CSRF security cookies are used only for authenticated administrator access.
            We apply HTTPS encryption in production, parameterized database queries, input
            validation, rate limiting, and password hashing to safeguard stored information.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">5. Data Retention &amp; Deletion</h2>
          <p className="mt-2">
            Inquiries are retained only as long as reasonably required to handle your request,
            complete ongoing project discussions, or comply with legal obligations. You may request
            correction or deletion of your inquiry data at any time by contacting us.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">6. Third-Party Services</h2>
          <p className="mt-2">
            Our website embeds Google Maps and links to external platforms such as WhatsApp and
            Instagram. Interactions with those external services are governed by their own privacy
            policies.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">7. Jurisdiction &amp; Contact</h2>
          <p className="mt-2">
            This Privacy Policy is governed by the laws of India, with exclusive jurisdiction in the
            courts of <strong>Ahmedabad, Gujarat, India</strong>. For privacy requests or inquiry
            removal, contact {COMPANY.name} ({COMPANY.directorTitle}: {COMPANY.director}) at{' '}
            <a href={COMPANY.emailHref} className="font-semibold text-amber-700 hover:underline">
              {COMPANY.email}
            </a>{' '}
            or call{' '}
            <a href={COMPANY.phoneHref} className="font-semibold text-amber-700 hover:underline">
              {COMPANY.phoneDisplay}
            </a>
            . Address: {COMPANY.address}.
          </p>
        </section>
      </article>
    </>
  );
}
