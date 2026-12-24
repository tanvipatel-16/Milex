import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, Ruler } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';
import PlaceholderBadge from './PlaceholderBadge';

export default function Lightbox({ projects, activeIndex, onClose, onNavigate }) {
  const project = projects[activeIndex];

  useEffect(() => {
    if (!project) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNavigate((activeIndex + 1) % projects.length);
      if (event.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + projects.length) % projects.length);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, activeIndex, projects.length, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
          aria-label="Close lightbox"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {projects.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => onNavigate((activeIndex - 1 + projects.length) % projects.length)}
              className="absolute left-3 top-1/3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
              aria-label="Previous project"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate((activeIndex + 1) % projects.length)}
              className="absolute right-3 top-1/3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
              aria-label="Next project"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div className="relative bg-slate-950">
          <img
            src={resolveMediaUrl(project.image_url)}
            alt={`${project.title} — ${project.category} construction project in ${project.location}`}
            className="max-h-[60vh] w-full object-contain"
          />
          {project.is_placeholder && <PlaceholderBadge className="absolute left-3 top-3" />}
        </div>

        <div className="p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-semibold text-amber-300">
              {project.category}
            </span>
            <span className="text-xs text-slate-400">
              {activeIndex + 1} / {projects.length}
            </span>
          </div>
          <h3 className="mt-2 text-xl font-bold">{project.title}</h3>
          {project.description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{project.description}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-amber-400" aria-hidden="true" />
              {project.location}
            </span>
            {project.area_sqft && (
              <span className="inline-flex items-center gap-1.5">
                <Ruler className="h-4 w-4 text-amber-400" aria-hidden="true" />
                {project.area_sqft}
              </span>
            )}
            {project.completion_year && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-amber-400" aria-hidden="true" />
                {project.completion_year}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
