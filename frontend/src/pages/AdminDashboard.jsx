import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Inbox,
  Images,
  Download,
  Trash2,
  CheckCircle2,
  MailOpen,
  Mail,
  Plus,
  Pencil,
  X,
  HardHat,
  AlertCircle,
} from 'lucide-react';
import SEO from '../components/SEO';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { COMPANY } from '../config/company';
import {
  adminLogout,
  fetchInquiries,
  updateInquiryReadStatus,
  deleteInquiryById,
  downloadInquiriesCsv,
  fetchProjects,
  createProject,
  updateProject,
  deleteProjectById,
  resolveMediaUrl,
} from '../services/api';

const EMPTY_PROJECT_FORM = {
  title: '',
  category: 'House',
  location: '',
  description: '',
  completion_year: '',
  area_sqft: '',
  imageFile: null,
};

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export default function AdminDashboard({ admin }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inquiries');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Inquiries state
  const [inquiries, setInquiries] = useState([]);
  const [inquiryFilter, setInquiryFilter] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingInquiries, setLoadingInquiries] = useState(true);

  // Projects state
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [savingProject, setSavingProject] = useState(false);

  function showNotice(type, text) {
    setFeedback({ type, text });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function loadInquiries(status = inquiryFilter) {
    setLoadingInquiries(true);
    try {
      const data = await fetchInquiries(status);
      setInquiries(data.inquiries || []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch (err) {
      if (err.status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      showNotice('error', err.message || 'Failed to load inquiries.');
    } finally {
      setLoadingInquiries(false);
    }
  }

  async function loadProjects() {
    setLoadingProjects(true);
    try {
      const data = await fetchProjects('All');
      setProjects(data.projects || []);
    } catch (err) {
      showNotice('error', err.message || 'Failed to load projects.');
    } finally {
      setLoadingProjects(false);
    }
  }

  useEffect(() => {
    loadInquiries(inquiryFilter);
  }, [inquiryFilter]);

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleLogout() {
    try {
      await adminLogout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  }

  async function handleToggleRead(inquiry) {
    try {
      await updateInquiryReadStatus(inquiry.id, !inquiry.is_read);
      showNotice('success', !inquiry.is_read ? 'Marked as read.' : 'Marked as unread.');
      await loadInquiries(inquiryFilter);
    } catch (err) {
      showNotice('error', err.message || 'Could not update inquiry status.');
    }
  }

  async function handleDeleteInquiry(id) {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    try {
      await deleteInquiryById(id);
      showNotice('success', 'Inquiry deleted.');
      await loadInquiries(inquiryFilter);
    } catch (err) {
      showNotice('error', err.message || 'Could not delete inquiry.');
    }
  }

  async function handleExportCsv() {
    try {
      await downloadInquiriesCsv();
      showNotice('success', 'Inquiries CSV downloaded.');
    } catch (err) {
      showNotice('error', err.message || 'CSV export failed.');
    }
  }

  function openAddProject() {
    setEditingProject(null);
    setProjectForm(EMPTY_PROJECT_FORM);
    setShowProjectForm(true);
    setFeedback({ type: '', text: '' });
  }

  function openEditProject(project) {
    setEditingProject(project);
    setProjectForm({
      title: project.title || '',
      category: project.category || 'House',
      location: project.location || '',
      description: project.description || '',
      completion_year: project.completion_year ? String(project.completion_year) : '',
      area_sqft: project.area_sqft || '',
      imageFile: null,
    });
    setShowProjectForm(true);
    setFeedback({ type: '', text: '' });
  }

  function handleProjectFileChange(event) {
    const file = event.target.files?.[0] || null;
    if (!file) {
      setProjectForm((prev) => ({ ...prev, imageFile: null }));
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showNotice('error', 'Only JPG, PNG, and WEBP image files are allowed.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      showNotice('error', 'Image must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    setProjectForm((prev) => ({ ...prev, imageFile: file }));
  }

  async function handleProjectSubmit(event) {
    event.preventDefault();
    setFeedback({ type: '', text: '' });

    if (projectForm.title.trim().length < 3 || projectForm.location.trim().length < 2) {
      showNotice('error', 'Please enter a valid project title and location.');
      return;
    }

    if (!editingProject && !projectForm.imageFile) {
      showNotice('error', 'Please choose a JPG, PNG, or WEBP project image (max 5 MB).');
      return;
    }

    const formData = new FormData();
    formData.append('title', projectForm.title.trim());
    formData.append('category', projectForm.category);
    formData.append('location', projectForm.location.trim());
    formData.append('description', projectForm.description.trim());
    formData.append('completion_year', projectForm.completion_year.trim());
    formData.append('area_sqft', projectForm.area_sqft.trim());
    if (projectForm.imageFile) {
      formData.append('image', projectForm.imageFile);
    }

    setSavingProject(true);
    try {
      if (editingProject) {
        await updateProject(editingProject.id, formData);
        showNotice('success', 'Project updated successfully.');
      } else {
        await createProject(formData);
        showNotice('success', 'Project added to gallery.');
      }
      setShowProjectForm(false);
      setEditingProject(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      await loadProjects();
    } catch (err) {
      showNotice('error', err.message || 'Could not save project.');
    } finally {
      setSavingProject(false);
    }
  }

  async function handleDeleteProject(project) {
    if (!window.confirm(`Delete project "${project.title}" from the gallery?`)) return;
    try {
      await deleteProjectById(project.id);
      showNotice('success', 'Project deleted.');
      await loadProjects();
    } catch (err) {
      showNotice('error', err.message || 'Could not delete project.');
    }
  }

  return (
    <>
      <SEO title="Admin Dashboard" description="Protected admin console." path="/admin" noindex />
      <div className="min-h-screen bg-slate-100">
        {/* Top Bar */}
        <header className="border-b border-slate-200 bg-slate-900 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
                <HardHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">
                  {COMPANY.name} — Admin
                </h1>
                <p className="text-xs text-slate-300">
                  Signed in as {admin?.name || admin?.email || 'Administrator'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {feedback.text && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mb-6 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm font-medium ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-green-200 bg-green-50 text-green-800'
              }`}
            >
              <span className="flex items-center gap-2">
                {feedback.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {feedback.text}
              </span>
              <button
                type="button"
                onClick={() => setFeedback({ type: '', text: '' })}
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Tabs */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === 'inquiries'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Inbox className="h-4 w-4" aria-hidden="true" />
                Inquiries
                {unreadCount > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === 'projects'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Images className="h-4 w-4" aria-hidden="true" />
                Gallery Projects ({projects.length})
              </button>
            </div>

            {activeTab === 'inquiries' ? (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter inquiries by status"
                  value={inquiryFilter}
                  onChange={(e) => setInquiryFilter(e.target.value)}
                  className="input-field w-auto py-2"
                >
                  <option value="">All Inquiries</option>
                  <option value="unread">Unread Only</option>
                  <option value="read">Read Only</option>
                </select>
                <button type="button" onClick={handleExportCsv} className="btn-primary py-2">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export CSV
                </button>
              </div>
            ) : (
              <button type="button" onClick={openAddProject} className="btn-primary py-2">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Project
              </button>
            )}
          </div>

          {/* INQUIRIES TAB */}
          {activeTab === 'inquiries' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {loadingInquiries ? (
                <p className="p-8 text-center text-sm text-slate-500">Loading inquiries...</p>
              ) : inquiries.length === 0 ? (
                <p className="p-10 text-center text-sm text-slate-500">
                  No inquiries found for the selected filter.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Name &amp; Mobile</th>
                        <th className="px-4 py-3 font-bold">Work Type</th>
                        <th className="px-4 py-3 font-bold">Location</th>
                        <th className="px-4 py-3 font-bold">Message</th>
                        <th className="px-4 py-3 font-bold">Date</th>
                        <th className="px-4 py-3 text-right font-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {inquiries.map((inq) => (
                        <tr
                          key={inq.id}
                          className={inq.is_read ? 'bg-white' : 'bg-amber-50/40'}
                        >
                          <td className="px-4 py-3.5 align-top">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                inq.is_read
                                  ? 'bg-slate-200 text-slate-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {inq.is_read ? 'Read' : 'Unread'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <p className="font-semibold text-slate-900">{inq.name}</p>
                            <a
                              href={`tel:+91${inq.mobile}`}
                              className="text-xs font-medium text-amber-700 hover:underline"
                            >
                              +91 {inq.mobile}
                            </a>
                          </td>
                          <td className="px-4 py-3.5 align-top text-slate-700">
                            {inq.work_type}
                          </td>
                          <td className="px-4 py-3.5 align-top text-slate-700">{inq.location}</td>
                          <td className="max-w-xs px-4 py-3.5 align-top text-slate-600">
                            {inq.message || <span className="italic text-slate-400">—</span>}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-slate-500">
                            {new Date(inq.created_at).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleRead(inq)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                title={inq.is_read ? 'Mark as unread' : 'Mark as read'}
                              >
                                {inq.is_read ? (
                                  <>
                                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                    Unread
                                  </>
                                ) : (
                                  <>
                                    <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                    Read
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteInquiry(inq.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                aria-label={`Delete inquiry from ${inq.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {showProjectForm && (
                <form
                  onSubmit={handleProjectSubmit}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {editingProject ? 'Edit Gallery Project' : 'Add New Gallery Project'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProjectForm(false);
                        setEditingProject(null);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                      aria-label="Close project form"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="proj-title" className="mb-1 block text-sm font-semibold text-slate-800">
                        Project Title *
                      </label>
                      <input
                        id="proj-title"
                        type="text"
                        required
                        maxLength={150}
                        value={projectForm.title}
                        onChange={(e) =>
                          setProjectForm((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="e.g., 3BHK Bungalow Turnkey"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label htmlFor="proj-cat" className="mb-1 block text-sm font-semibold text-slate-800">
                        Category *
                      </label>
                      <select
                        id="proj-cat"
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm((prev) => ({ ...prev, category: e.target.value }))
                        }
                        className="input-field"
                      >
                        <option value="House">House</option>
                        <option value="Godown">Godown</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="proj-loc" className="mb-1 block text-sm font-semibold text-slate-800">
                        Location *
                      </label>
                      <input
                        id="proj-loc"
                        type="text"
                        required
                        maxLength={160}
                        value={projectForm.location}
                        onChange={(e) =>
                          setProjectForm((prev) => ({ ...prev, location: e.target.value }))
                        }
                        placeholder="e.g., Gota, Ahmedabad"
                        className="input-field"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="proj-area" className="mb-1 block text-sm font-semibold text-slate-800">
                          Area (optional)
                        </label>
                        <input
                          id="proj-area"
                          type="text"
                          maxLength={60}
                          value={projectForm.area_sqft}
                          onChange={(e) =>
                            setProjectForm((prev) => ({ ...prev, area_sqft: e.target.value }))
                          }
                          placeholder="2,400 sq. ft."
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label htmlFor="proj-year" className="mb-1 block text-sm font-semibold text-slate-800">
                          Year (optional)
                        </label>
                        <input
                          id="proj-year"
                          type="number"
                          min="1990"
                          max="2100"
                          value={projectForm.completion_year}
                          onChange={(e) =>
                            setProjectForm((prev) => ({
                              ...prev,
                              completion_year: e.target.value,
                            }))
                          }
                          placeholder="2026"
                          className="input-field"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="proj-desc" className="mb-1 block text-sm font-semibold text-slate-800">
                        Description
                      </label>
                      <textarea
                        id="proj-desc"
                        rows={3}
                        maxLength={2000}
                        value={projectForm.description}
                        onChange={(e) =>
                          setProjectForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                        placeholder="Key scope, structure type, and highlights..."
                        className="input-field"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="proj-image" className="mb-1 block text-sm font-semibold text-slate-800">
                        Project Image {editingProject ? '(leave blank to keep existing)' : '*'}{' '}
                        <span className="font-normal text-slate-500">
                          — JPG, PNG, or WEBP, max 5 MB
                        </span>
                      </label>
                      <input
                        id="proj-image"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleProjectFileChange}
                        className="block w-full text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-amber-800 hover:file:bg-amber-200"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="submit" disabled={savingProject} className="btn-primary">
                      {savingProject
                        ? 'Saving...'
                        : editingProject
                        ? 'Update Project'
                        : 'Save Project'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProjectForm(false);
                        setEditingProject(null);
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {loadingProjects ? (
                <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                  Loading projects...
                </p>
              ) : projects.length === 0 ? (
                <p className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
                  No gallery projects yet. Click “Add Project” to upload your first photo.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => (
                    <article
                      key={project.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <div className="relative aspect-[4/3] bg-slate-900">
                        <img
                          src={resolveMediaUrl(project.image_url)}
                          alt={project.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {project.is_placeholder && (
                          <PlaceholderBadge className="absolute left-2.5 top-2.5" />
                        )}
                      </div>
                      <div className="p-4">
                        <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          {project.category}
                        </span>
                        <h3 className="mt-1.5 font-bold text-slate-900">{project.title}</h3>
                        <p className="text-xs text-slate-500">{project.location}</p>
                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProject(project)}
                            className="btn-secondary flex-1 py-1.5 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(project)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
