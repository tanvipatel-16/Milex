import { useEffect } from 'react';

const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, '');

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
}

export default function SEO({ title, description, path = '/', noindex = false }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Milex Construction`
      : 'Milex Construction | We Make a Quality — Gujarat Turnkey Construction';
    document.title = fullTitle;

    if (description) {
      upsertMeta('meta[name="description"]', { name: 'description', content: description });
      upsertMeta('meta[property="og:description"]', {
        property: 'og:description',
        content: description,
      });
    }

    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    if (SITE_URL) {
      upsertMeta('meta[property="og:url"]', {
        property: 'og:url',
        content: `${SITE_URL}${path}`,
      });
    }

    if (noindex) {
      upsertMeta('meta[name="robots"]', { name: 'robots', content: 'noindex, nofollow' });
    } else {
      const robotsTag = document.head.querySelector('meta[name="robots"]');
      if (robotsTag) robotsTag.remove();
    }
  }, [title, description, path, noindex]);

  return null;
}
