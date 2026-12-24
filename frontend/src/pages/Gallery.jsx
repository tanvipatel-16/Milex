import { useEffect, useState } from 'react';
import { MapPin, ZoomIn, Calendar, Ruler } from 'lucide-react';
import SEO from '../components/SEO';
import Lightbox from '../components/Lightbox';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { PROJECT_CATEGORIES } from '../config/company';
import { fetchProjects, resolveMediaUrl } from '../services/api';

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProjects(activeCategory);
        if (active) setProjects(data.projects || []);
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load gallery projects right now.');
          setProjects([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [activeCategory]);

  return (
    <>
      <SEO
        title="Gallery & Projects"
        description="Browse Milex Construction house, godown, warehouse, and commercial building projects across Ahmedabad, Gandhinagar, and Himatnagar."
        path="/gallery"
      />

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Our Portfolio
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Gallery &amp; Projects
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Filter projects by category and click any image to open the full lightbox preview.
            Sample placeholder visuals are clearly labeled and can be replaced anytime from the
            admin panel.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Category Filter */}
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by category"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setActiveCategory(category);
                  setLightboxIndex(null);
                }}
                aria-pressed={isSelected}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-200"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-slate-800">
              No projects found in the “{activeCategory}” category yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon or try selecting another category filter.
            </p>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <article
                key={project.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-900 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
                  aria-label={`Open ${project.title} in lightbox`}
                >
                  <img
                    src={resolveMediaUrl(project.image_url)}
                    alt={`${project.title} — ${project.category} construction project in ${project.location}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {project.is_placeholder && (
                    <PlaceholderBadge className="absolute left-3 top-3" />
                  )}
                  <span className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/75 text-white opacity-90 transition group-hover:bg-amber-600">
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <div className="p-5">
                  <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {project.category}
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{project.title}</h2>
                  {project.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                      {project.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                      {project.location}
                    </span>
                    {project.area_sqft && (
                      <span className="inline-flex items-center gap-1">
                        <Ruler className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                        {project.area_sqft}
                      </span>
                    )}
                    {project.completion_year && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                        {project.completion_year}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {lightboxIndex !== null && (
        <Lightbox
          projects={projects}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(idx) => setLightboxIndex(idx)}
        />
      )}
    </>
  );
}
