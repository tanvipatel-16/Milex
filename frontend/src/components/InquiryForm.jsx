import { useState, useId } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { WORK_TYPE_OPTIONS, COMPANY } from '../config/company';
import { submitInquiry } from '../services/api';

function normalizeMobileInput(raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
}

export default function InquiryForm({
  heading = 'Request a Free Consultation',
  subtext = 'Share your project requirements and our team will call you back promptly.',
  compact = false,
}) {
  const uid = useId();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    work_type: WORK_TYPE_OPTIONS[0],
    location: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  function validate() {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const cleanedMobile = normalizeMobileInput(form.mobile);
    const trimmedLocation = form.location.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[6-9][0-9]{9}$/.test(cleanedMobile)) {
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }
    if (!WORK_TYPE_OPTIONS.includes(form.work_type)) {
      nextErrors.work_type = 'Please choose a valid type of work.';
    }
    if (trimmedLocation.length < 2) {
      nextErrors.location = 'Please enter your project location (e.g., Gota, Ahmedabad).';
    }
    if (form.message.length > 2000) {
      nextErrors.message = 'Message must be under 2000 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'mobile' ? normalizeMobileInput(value) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
    if (successMsg) setSuccessMsg('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    setSuccessMsg('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await submitInquiry({
        name: form.name.trim(),
        mobile: normalizeMobileInput(form.mobile),
        work_type: form.work_type,
        location: form.location.trim(),
        message: form.message.trim(),
      });
      setSuccessMsg(
        response.message || 'Thank you! Your inquiry has been saved. We will contact you soon.'
      );
      setForm({
        name: '',
        mobile: '',
        work_type: WORK_TYPE_OPTIONS[0],
        location: '',
        message: '',
      });
      setErrors({});
    } catch (err) {
      if (err.details && err.details.length > 0) {
        const mapped = {};
        err.details.forEach((d) => {
          mapped[d.field] = d.message;
        });
        setErrors(mapped);
      }
      setServerError(
        err.message || `Could not submit inquiry. You can also call ${COMPANY.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className={`${compact ? 'text-xl' : 'text-2xl'} font-extrabold text-slate-900`}>
        {heading}
      </h2>
      {subtext && <p className="mt-1.5 text-sm text-slate-600">{subtext}</p>}

      {successMsg && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3.5 text-sm text-green-800"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-name`} className="mb-1.5 block text-sm font-semibold text-slate-800">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id={`${uid}-name`}
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., Suresh Patel"
              className={`input-field ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            />
            {errors.name && (
              <p id={`${uid}-name-error`} className="mt-1 text-xs font-medium text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${uid}-mobile`} className="mb-1.5 block text-sm font-semibold text-slate-800">
              Mobile Number (10 digits) <span className="text-red-600">*</span>
            </label>
            <input
              id={`${uid}-mobile`}
              name="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              maxLength={10}
              value={form.mobile}
              onChange={handleChange}
              placeholder="e.g., 9876543210"
              className={`input-field ${errors.mobile ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              aria-invalid={Boolean(errors.mobile)}
              aria-describedby={errors.mobile ? `${uid}-mobile-error` : undefined}
            />
            {errors.mobile && (
              <p id={`${uid}-mobile-error`} className="mt-1 text-xs font-medium text-red-600">
                {errors.mobile}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-work-type`} className="mb-1.5 block text-sm font-semibold text-slate-800">
              Type of Work <span className="text-red-600">*</span>
            </label>
            <select
              id={`${uid}-work-type`}
              name="work_type"
              required
              value={form.work_type}
              onChange={handleChange}
              className={`input-field ${errors.work_type ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              aria-invalid={Boolean(errors.work_type)}
            >
              {WORK_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.work_type && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.work_type}</p>
            )}
          </div>

          <div>
            <label htmlFor={`${uid}-location`} className="mb-1.5 block text-sm font-semibold text-slate-800">
              Site Location <span className="text-red-600">*</span>
            </label>
            <input
              id={`${uid}-location`}
              name="location"
              type="text"
              required
              maxLength={160}
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Gota, Ahmedabad"
              className={`input-field ${errors.location ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? `${uid}-location-error` : undefined}
            />
            {errors.location && (
              <p id={`${uid}-location-error`} className="mt-1 text-xs font-medium text-red-600">
                {errors.location}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor={`${uid}-message`} className="mb-1.5 block text-sm font-semibold text-slate-800">
            Message / Project Details
          </label>
          <textarea
            id={`${uid}-message`}
            name="message"
            rows={compact ? 3 : 4}
            maxLength={2000}
            value={form.message}
            onChange={handleChange}
            placeholder="Approximate plot size, floors, timeline, or any specific questions..."
            className="input-field resize-y"
          />
          {errors.message && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.message}</p>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
          <Send className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Submitting...' : 'Submit Inquiry'}
        </button>

        <p className="text-xs text-slate-500">
          By submitting, you agree to our inquiry handling described in our Privacy Policy.
          Maximum 5 submissions per hour per IP for spam protection.
        </p>
      </form>
    </div>
  );
}
