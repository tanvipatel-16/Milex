import SEO from '../components/SEO';
import { COMPANY } from '../config/company';

export default function Terms() {
  return (
    <>
      <SEO
        title="Terms & Conditions"
        description="Terms and Conditions for using the Milex Construction website, submitting inquiries, and engaging construction services in Gujarat, India."
        path="/terms"
      />

      <section className="bg-slate-900 py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-300">Last updated: December 2026</p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6 sm:text-base">
        <section>
          <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p className="mt-2">
            By accessing or using the {COMPANY.name} website, you agree to be bound by these Terms
            &amp; Conditions. If you do not agree with any part of these terms, please refrain from
            using this website.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">2. Website Information &amp; Estimates</h2>
          <p className="mt-2">
            Descriptions of construction services, project categories, photos (including placeholder
            illustrations), and timelines displayed on this website are for general informational
            purposes only. Actual project pricing, material specifications, drawings, payment
            milestones, and completion schedules are governed exclusively by a separate written
            agreement signed between {COMPANY.name} and the client.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">3. Inquiry Submissions &amp; Use</h2>
          <p className="mt-2">
            When you submit an inquiry form, you confirm that the contact details and project
            information provided are accurate and belong to you. Submitting an inquiry does not
            create a binding construction contract or reserve project dates. {COMPANY.name} reserves
            the right to accept, decline, or rate-limit inquiries to prevent spam or misuse.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">4. Client Responsibilities</h2>
          <p className="mt-2">
            For engaged construction projects, the client is generally responsible for providing
            clear land title documentation, required local municipal or authority approvals,
            utility connections (unless agreed otherwise in writing), and timely stage payments
            according to the executed contract.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">5. Limitation of Liability</h2>
          <p className="mt-2">
            To the maximum extent permitted by applicable Indian law, {COMPANY.name}, its{' '}
            {COMPANY.directorTitle} ({COMPANY.director}), and team members shall not be liable for
            any indirect, incidental, special, or consequential damages arising from your use of
            this website, reliance on general informational content, temporary website downtime, or
            third-party links (such as Google Maps, WhatsApp, or Instagram). Liability for actual
            construction work is strictly limited to the terms of the signed written contract.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">6. Force Majeure</h2>
          <p className="mt-2">
            Construction schedules may be affected by events outside reasonable control, including
            extreme weather, heavy rainfall, government restrictions, strikes, or material supply
            disruptions. Reasonable extensions will be communicated transparently.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">7. Intellectual Property</h2>
          <p className="mt-2">
            All text, logos, branding, layouts, and uploaded project media on this website belong
            to {COMPANY.name} (or are used with permission) and may not be copied or republished for
            commercial purposes without prior written consent.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">8. Governing Law &amp; Jurisdiction</h2>
          <p className="mt-2">
            These Terms &amp; Conditions are governed by the laws of India. Any dispute arising out
            of or in connection with this website or preliminary inquiries shall be subject to the
            exclusive jurisdiction of the competent courts located in{' '}
            <strong>Ahmedabad, Gujarat, India</strong>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">9. Contact Us</h2>
          <p className="mt-2">
            For questions regarding these Terms &amp; Conditions, please contact {COMPANY.name} at{' '}
            <a href={COMPANY.emailHref} className="font-semibold text-amber-700 hover:underline">
              {COMPANY.email}
            </a>{' '}
            or call{' '}
            <a href={COMPANY.phoneHref} className="font-semibold text-amber-700 hover:underline">
              {COMPANY.phoneDisplay}
            </a>
            . Office address: {COMPANY.address}.
          </p>
        </section>
      </article>
    </>
  );
}
