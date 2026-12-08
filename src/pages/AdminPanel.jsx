import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  BarChart3,
  MessageSquarePlus,
  Star,
  CheckCircle2,
  Trash2,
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

function formatFeedbackTime(timestamp) {
  if (!timestamp?.toDate) return 'Just now';
  return timestamp.toDate().toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AdminPanel() {
  const [postsCount, setPostsCount] = useState(0);
  const [eventsCount, setEventsCount] = useState(0);
  const [lostFoundItems, setLostFoundItems] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [resourcesCount, setResourcesCount] = useState(0);
  const [feedbackList, setFeedbackList] = useState([]);

  // Usability feedback form state
  const [testerName, setTesterName] = useState('Peer Tester');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubPosts = onSnapshot(collection(db, 'posts'), (snap) => {
      setPostsCount(snap.size);
    });

    const unsubEvents = onSnapshot(collection(db, 'events'), (snap) => {
      setEventsCount(snap.size);
    });

    const unsubLostFound = onSnapshot(collection(db, 'lost_and_found'), (snap) => {
      setLostFoundItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubTickets = onSnapshot(collection(db, 'help_tickets'), (snap) => {
      setTickets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubResources = onSnapshot(collection(db, 'study_resources'), (snap) => {
      setResourcesCount(snap.size);
    });

    const feedbackQuery = query(
      collection(db, 'usability_feedback'),
      orderBy('createdAt', 'desc')
    );
    const unsubFeedback = onSnapshot(feedbackQuery, (snap) => {
      setFeedbackList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubPosts();
      unsubEvents();
      unsubLostFound();
      unsubTickets();
      unsubResources();
      unsubFeedback();
    };
  }, []);

  async function handleAddFeedback(e) {
    e.preventDefault();
    if (!comment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'usability_feedback'), {
        testerName: testerName.trim() || 'Student Tester',
        rating: Number(rating) || 5,
        comment: comment.trim(),
        createdAt: serverTimestamp(),
      });
      setComment('');
      setRating(5);
    } catch (error) {
      console.error('Error saving usability feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteFeedback(id) {
    try {
      await deleteDoc(doc(db, 'usability_feedback', id));
    } catch (error) {
      console.error('Error deleting feedback:', error);
    }
  }

  const totalRecords =
    postsCount +
    eventsCount +
    lostFoundItems.length +
    tickets.length +
    resourcesCount;

  const resolvedTickets = tickets.filter((t) => t.status === 'Resolved').length;
  const ticketResolutionRate =
    tickets.length > 0 ? Math.round((resolvedTickets / tickets.length) * 100) : 0;

  const returnedItems = lostFoundItems.filter(
    (item) => item.status === 'Returned'
  ).length;
  const returnRate =
    lostFoundItems.length > 0
      ? Math.round((returnedItems / lostFoundItems.length) * 100)
      : 0;

  const avgRating =
    feedbackList.length > 0
      ? (
          feedbackList.reduce((acc, item) => acc + (Number(item.rating) || 0), 0) /
          feedbackList.length
        ).toFixed(1)
      : '—';

  const moduleBreakdown = [
    { name: 'Community Feed', count: postsCount },
    { name: 'Campus Events', count: eventsCount },
    { name: 'Lost & Found', count: lostFoundItems.length },
    { name: 'Help Desk Tickets', count: tickets.length },
    { name: 'Study Resources', count: resourcesCount },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E]">
          <ShieldCheck className="w-3.5 h-3.5" /> Community Project Evaluation
        </span>
        <h2 className="text-2xl font-bold text-[#173B3B] mt-2">
          Admin &amp; Usability Dashboard
        </h2>
        <p className="text-sm text-[#173B3B]/70 mt-1">
          Live adoption metrics, resolution efficiency, and student usability feedback for your exam review.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs">
          <p className="text-xs font-semibold text-[#173B3B]/60">Total Live Records</p>
          <p className="text-2xl font-extrabold text-[#173B3B] mt-1">{totalRecords}</p>
          <p className="text-[11px] text-[#0F766E] font-medium mt-1">
            Synced across 5 Firestore modules
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs">
          <p className="text-xs font-semibold text-[#173B3B]/60">
            Help Desk Resolution
          </p>
          <p className="text-2xl font-extrabold text-[#173B3B] mt-1">
            {ticketResolutionRate}%
          </p>
          <p className="text-[11px] text-[#173B3B]/60 mt-1">
            {resolvedTickets} of {tickets.length} tickets resolved
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs">
          <p className="text-xs font-semibold text-[#173B3B]/60">
            Lost &amp; Found Return Rate
          </p>
          <p className="text-2xl font-extrabold text-[#173B3B] mt-1">{returnRate}%</p>
          <p className="text-[11px] text-[#173B3B]/60 mt-1">
            {returnedItems} of {lostFoundItems.length} items returned
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs">
          <p className="text-xs font-semibold text-[#173B3B]/60">
            Avg. Usability Rating
          </p>
          <p className="text-2xl font-extrabold text-[#173B3B] mt-1 flex items-center gap-1.5">
            <span>{avgRating}</span>
            {avgRating !== '—' && <span className="text-sm font-semibold text-[#0F766E]">/ 5.0</span>}
          </p>
          <p className="text-[11px] text-[#173B3B]/60 mt-1">
            From {feedbackList.length} tester response{feedbackList.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Module Adoption + Student Usability Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Module Adoption Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-teal-900/10 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0F766E]" />
            <h3 className="font-bold text-base text-[#173B3B]">
              Module Adoption Breakdown
            </h3>
          </div>

          <div className="space-y-3.5">
            {moduleBreakdown.map((mod) => {
              const widthPct =
                totalRecords > 0 ? Math.max(8, Math.round((mod.count / totalRecords) * 100)) : 0;

              return (
                <div key={mod.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#173B3B]">{mod.name}</span>
                    <span className="font-bold text-[#0F766E]">{mod.count}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F6FAF9] overflow-hidden border border-teal-900/5">
                    <div
                      className="h-full rounded-full bg-[#0F766E] transition-all"
                      style={{ width: `${mod.count > 0 ? widthPct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Student Usability Feedback Form & Log */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-teal-900/10 p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-[#0F766E]" />
            <h3 className="font-bold text-base text-[#173B3B]">
              Student Usability Feedback Log
            </h3>
          </div>

          <form onSubmit={handleAddFeedback} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Tester Name / Role
                </label>
                <input
                  type="text"
                  value={testerName}
                  onChange={(e) => setTesterName(e.target.value)}
                  placeholder="e.g., 3rd Sem ECE Classmate"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Ease of Use (1–5)
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  <option value={5}>5 — Very Easy</option>
                  <option value={4}>4 — Easy</option>
                  <option value={3}>3 — Moderate</option>
                  <option value={2}>2 — Needs Work</option>
                  <option value={1}>1 — Confusing</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share feedback on navigation, speed, or usefulness..."
                className="flex-1 rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white transition cursor-pointer shrink-0"
              >
                {isSubmitting ? 'Saving...' : 'Log Feedback'}
              </button>
            </div>
          </form>

          {/* Recent Feedback Entries */}
          <div className="space-y-2.5 pt-2 border-t border-teal-900/10 max-h-64 overflow-y-auto">
            {feedbackList.length === 0 ? (
              <p className="text-xs text-[#173B3B]/60 py-4 text-center">
                No usability feedback logged yet. Add a test entry above during your demo.
              </p>
            ) : (
              feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className="p-3.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#173B3B]">
                        {fb.testerName || 'Student Tester'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E]">
                        <Star className="w-3 h-3 fill-current" /> {fb.rating}/5
                      </span>
                    </div>
                    <p className="text-xs text-[#173B3B]/80">{fb.comment}</p>
                    <p className="text-[11px] text-[#173B3B]/50 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-[#0F766E]" />
                      {formatFeedbackTime(fb.createdAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteFeedback(fb.id)}
                    title="Delete feedback"
                    className="p-1.5 rounded-lg text-[#173B3B]/40 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}