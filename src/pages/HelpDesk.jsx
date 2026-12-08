import { useEffect, useState } from 'react';
import {
  LifeBuoy,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  RotateCcw,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const statusTabs = ['All', 'Open', 'Resolved'];
const ticketCategories = [
  'Lab & Equipment',
  'Wi-Fi & IT Portal',
  'Academics & Exams',
  'Campus Facilities',
  'Other',
];

const priorityStyles = {
  Low: 'bg-slate-100 text-slate-700',
  Normal: 'bg-[#CCFBF1] text-[#0F766E]',
  Urgent: 'bg-amber-100 text-amber-800',
};

function formatTicketTime(timestamp) {
  if (!timestamp?.toDate) return 'Just now';
  return timestamp.toDate().toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function HelpDesk() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline Ticket Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Lab & Equipment');
  const [priority, setPriority] = useState('Normal');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [studentName, setStudentName] = useState('Student Member');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const ticketsQuery = query(
      collection(db, 'help_tickets'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      ticketsQuery,
      (snapshot) => {
        const fetched = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setTickets(fetched);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading help tickets:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleCreateTicket(e) {
    e.preventDefault();
    if (!subject.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'help_tickets'), {
        subject: subject.trim(),
        category,
        priority,
        location: location.trim() || 'Main Block',
        details: details.trim(),
        studentName: studentName.trim() || 'Student Member',
        status: 'Open',
        createdAt: serverTimestamp(),
      });

      setSubject('');
      setLocation('');
      setDetails('');
      setPriority('Normal');
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error creating help ticket:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleStatus(ticket) {
    const nextStatus = ticket.status === 'Resolved' ? 'Open' : 'Resolved';
    try {
      await updateDoc(doc(db, 'help_tickets', ticket.id), {
        status: nextStatus,
      });
    } catch (error) {
      console.error('Error updating ticket status:', error);
    }
  }

  async function handleDeleteTicket(ticketId) {
    try {
      await deleteDoc(doc(db, 'help_tickets', ticketId));
    } catch (error) {
      console.error('Error deleting help ticket:', error);
    }
  }

  const openCount = tickets.filter((t) => t.status !== 'Resolved').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus =
      selectedStatus === 'All' || t.status === selectedStatus;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.subject?.toLowerCase().includes(q) ||
      t.details?.toLowerCase().includes(q) ||
      t.category?.toLowerCase().includes(q) ||
      t.location?.toLowerCase().includes(q) ||
      t.studentName?.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <LifeBuoy className="w-3.5 h-3.5" /> Student Support Desk
          </span>
          <h2 className="text-2xl font-bold text-[#173B3B] mt-2">
            Student Help Desk
          </h2>
          <p className="text-sm text-[#173B3B]/70 mt-1">
            Raise campus support requests and track live resolution status.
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
              <Plus className="w-4 h-4" /> Raise Ticket
            </>
          )}
        </button>
      </div>

      {/* Inline Collapsible Ticket Form */}
      {isFormOpen && (
        <div className="bg-white rounded-2xl border-2 border-[#0F766E]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#173B3B]">
              Submit a Support Ticket
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 rounded-lg text-[#173B3B]/60 hover:bg-[#F6FAF9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateTicket} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  {ticketCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="Low">Low</option>
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Block / Lab / Room
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Digital Electronics Lab"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Issue Summary
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., CRO probe faulty on Workbench 4"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Submitted By
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Additional Details (optional)
                </label>
                <input
                  type="text"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Add extra context to help lab staff or coordinators resolve faster..."
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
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
                  {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Search & Status Tabs */}
      <div className="bg-white rounded-2xl border border-teal-900/10 p-4 shadow-2xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#173B3B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets by issue, lab, category, or student..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10 text-sm text-[#173B3B] placeholder:text-[#173B3B]/45 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            {statusTabs.map((tab) => {
              const active = selectedStatus === tab;
              const count =
                tab === 'All'
                  ? tickets.length
                  : tab === 'Open'
                  ? openCount
                  : resolvedCount;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedStatus(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-2xs'
                      : 'bg-[#F6FAF9] text-[#173B3B]/75 hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[#173B3B]/60">
            Resolution rate:{' '}
            <strong className="text-[#0F766E]">
              {tickets.length > 0
                ? `${Math.round((resolvedCount / tickets.length) * 100)}%`
                : '0%'}
            </strong>
          </span>
        </div>
      </div>

      {/* Ticket List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-8 text-center text-sm text-[#173B3B]/60">
          Loading help desk tickets...
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-10 text-center">
          <p className="text-sm font-semibold text-[#173B3B]">
            No help desk tickets found
          </p>
          <p className="text-xs text-[#173B3B]/60 mt-1">
            Click <strong>+ Raise Ticket</strong> to submit a campus query or lab issue.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => {
            const isResolved = ticket.status === 'Resolved';

            return (
              <div
                key={ticket.id}
                className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs hover:border-[#0F766E]/35 transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isResolved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isResolved ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Resolved
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> Open
                        </>
                      )}
                    </span>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                        priorityStyles[ticket.priority] ||
                        'bg-[#CCFBF1] text-[#0F766E]'
                      }`}
                    >
                      {ticket.priority || 'Normal'} Priority
                    </span>

                    <span className="text-xs font-medium text-[#173B3B]/60">
                      {ticket.category} • {ticket.location || 'Main Block'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#173B3B]">
                    {ticket.subject}
                  </h3>

                  {ticket.details && (
                    <p className="text-xs text-[#173B3B]/75 leading-relaxed">
                      {ticket.details}
                    </p>
                  )}

                  <p className="text-xs text-[#173B3B]/55 pt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{ticket.studentName || 'Student Member'}</span>
                    <span>•</span>
                    <span>{formatTicketTime(ticket.createdAt)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(ticket)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer ${
                      isResolved
                        ? 'bg-[#F6FAF9] hover:bg-[#CCFBF1]/60 text-[#173B3B]/75 border border-teal-900/10'
                        : 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                    }`}
                  >
                    {isResolved ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" /> Reopen
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteTicket(ticket.id)}
                    title="Delete ticket"
                    className="p-2 rounded-xl text-[#173B3B]/45 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}