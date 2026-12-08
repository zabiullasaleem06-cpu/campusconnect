import { useEffect, useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  ExternalLink,
  Clock,
  Trash2,
  X,
  FileText,
  FolderOpen,
} from 'lucide-react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const resourceTypes = [
  'All',
  'Lecture Notes',
  'Lab Manual',
  'Question Bank',
  'Reference Link',
];

const typeBadgeStyles = {
  'Lecture Notes': 'bg-[#CCFBF1] text-[#0F766E]',
  'Lab Manual': 'bg-teal-100 text-teal-800',
  'Question Bank': 'bg-amber-100 text-amber-800',
  'Reference Link': 'bg-emerald-100 text-emerald-800',
};

function formatAddedDate(timestamp) {
  if (!timestamp?.toDate) return 'Just now';
  return timestamp.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function StudyResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline Share Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [subjectCode, setSubjectCode] = useState('');
  const [title, setTitle] = useState('');
  const [resourceType, setResourceType] = useState('Lecture Notes');
  const [semester, setSemester] = useState('3rd Sem');
  const [resourceUrl, setResourceUrl] = useState('');
  const [description, setDescription] = useState('');
  const [uploadedBy, setUploadedBy] = useState('Student Member');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const resourcesQuery = query(
      collection(db, 'study_resources'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      resourcesQuery,
      (snapshot) => {
        const fetched = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setResources(fetched);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading study resources:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleAddResource(e) {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'study_resources'), {
        subjectCode: subjectCode.trim().toUpperCase() || 'GEN 101',
        title: title.trim(),
        resourceType,
        semester: semester.trim() || '3rd Sem',
        resourceUrl: normalizeUrl(resourceUrl),
        description: description.trim(),
        uploadedBy: uploadedBy.trim() || 'Student Member',
        createdAt: serverTimestamp(),
      });

      setSubjectCode('');
      setTitle('');
      setResourceUrl('');
      setDescription('');
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error saving study resource:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteResource(resourceId) {
    try {
      await deleteDoc(doc(db, 'study_resources', resourceId));
    } catch (error) {
      console.error('Error deleting study resource:', error);
    }
  }

  const filteredResources = resources.filter((res) => {
    const matchesType =
      selectedType === 'All' || res.resourceType === selectedType;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      res.title?.toLowerCase().includes(q) ||
      res.subjectCode?.toLowerCase().includes(q) ||
      res.description?.toLowerCase().includes(q) ||
      res.semester?.toLowerCase().includes(q) ||
      res.uploadedBy?.toLowerCase().includes(q);

    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <BookOpen className="w-3.5 h-3.5" /> Peer Academic Repository
          </span>
          <h2 className="text-2xl font-bold text-[#173B3B] mt-2">
            Study Resources &amp; Courseware
          </h2>
          <p className="text-sm text-[#173B3B]/70 mt-1">
            Access and share subject-wise notes, lab manuals, and question banks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFormOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer self-start sm:self-auto"
        >
          {isFormOpen ? (
            <>
              <X className="w-4 h-4" /> Close Form
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" /> Share Resource
            </>
          )}
        </button>
      </div>

      {/* Inline Collapsible Resource Form */}
      {isFormOpen && (
        <div className="bg-white rounded-2xl border-2 border-[#0F766E]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#173B3B]">
              Share Study Material
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 rounded-lg text-[#173B3B]/60 hover:bg-[#F6FAF9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddResource} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Subject Code
                </label>
                <input
                  type="text"
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  placeholder="e.g., BEC301 / Network Analysis"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Resource Type
                </label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  {resourceTypes
                    .filter((t) => t !== 'All')
                    .map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Semester / Branch
                </label>
                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="e.g., 3rd Sem ECE"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Resource Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Module 1–3 Solved Numericals & Question Bank"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Shared By
                </label>
                <input
                  type="text"
                  value={uploadedBy}
                  onChange={(e) => setUploadedBy(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Drive / Docs / Repo Link (optional)
                </label>
                <input
                  type="text"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="e.g., drive.google.com/..."
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Short Note (optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key topics covered..."
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[#173B3B]/75 hover:bg-[#F6FAF9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl text-sm font-medium bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Publish Resource'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Search & Resource Type Filter Bar */}
      <div className="bg-white rounded-2xl border border-teal-900/10 p-4 shadow-2xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#173B3B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by subject code, title, semester, or contributor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10 text-sm text-[#173B3B] placeholder:text-[#173B3B]/45 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {resourceTypes.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-2xs'
                    : 'bg-[#F6FAF9] text-[#173B3B]/75 hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Courseware Cards Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-8 text-center text-sm text-[#173B3B]/60">
          Loading study resources...
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-10 text-center">
          <p className="text-sm font-semibold text-[#173B3B]">
            No study resources found
          </p>
          <p className="text-xs text-[#173B3B]/60 mt-1">
            Click <strong>+ Share Resource</strong> to upload notes, lab manuals, or Drive links.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs hover:border-[#0F766E]/35 transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* Top Subject Code + Delete */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide px-2.5 py-1 rounded-lg bg-[#F6FAF9] border border-teal-900/10 text-[#173B3B]">
                    {res.subjectCode || 'COURSE'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        typeBadgeStyles[res.resourceType] ||
                        'bg-[#CCFBF1] text-[#0F766E]'
                      }`}
                    >
                      {res.resourceType}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteResource(res.id)}
                      title="Delete resource"
                      className="p-1.5 rounded-lg text-[#173B3B]/45 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-base font-bold text-[#173B3B] leading-snug">
                    {res.title}
                  </h3>
                  <p className="text-xs font-medium text-[#0F766E] mt-1">
                    {res.semester || 'General'}
                  </p>
                </div>

                {res.description && (
                  <p className="text-xs text-[#173B3B]/75 leading-relaxed line-clamp-2">
                    {res.description}
                  </p>
                )}
              </div>

              {/* Bottom Contributor + Courseware Link */}
              <div className="pt-3 border-t border-teal-900/5 flex items-center justify-between gap-2">
                <p className="text-[11px] text-[#173B3B]/60 flex items-center gap-1 truncate">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {res.uploadedBy || 'Student Member'} •{' '}
                    {formatAddedDate(res.createdAt)}
                  </span>
                </p>

                {res.resourceUrl ? (
                  <a
                    href={res.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white transition shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5" /> Open{' '}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F6FAF9] text-[#173B3B]/60 shrink-0">
                    <FileText className="w-3 h-3" /> Notes Listed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}