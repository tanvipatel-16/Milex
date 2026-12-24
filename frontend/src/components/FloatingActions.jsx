import { Phone, MessageCircle } from 'lucide-react';
import { COMPANY } from '../config/company';

export default function FloatingActions() {
  return (
    <div
      className="fixed bottom-4 right-4 z-30 flex flex-col gap-2.5 md:hidden"
      aria-label="Quick contact actions"
    >
      <a
        href={COMPANY.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white shadow-lg ring-2 ring-white transition hover:bg-green-700"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
      <a
        href={COMPANY.phoneHref}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-600 text-white shadow-lg ring-2 ring-white transition hover:bg-amber-700"
        aria-label={`Call ${COMPANY.phoneDisplay}`}
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
      </a>
    </div>
  );
}
