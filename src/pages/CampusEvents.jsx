import { useEffect, useState } from 'react';
import {
  Calendar,
  MapPin,
  Search,
  Plus,
  Users,
  Sparkles,
  CheckCircle2,
  X,
  Trash2,
} from 'lucide-react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const categories = ['All', 'Tech', 'Cultural', 'Sports', 'Workshops'];

const bannerGradients = {
  Tech: 'from-[#0F766E] to-[#115E59]',
  Cultural: 'from-teal-600 to-emerald-600',
  Sports: 'from-emerald-700 to-teal-700',
  Workshops: 'from-[#173B3B] to-[#0F766E]',
};

function formatBadgeDate(dateStr) {
  if (!dateStr) return { day: 'TBA', month: 'EVENT' };
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return { day: 'TBA', month: 'EVENT' };
  return {
    day: parsed.toLocaleDateString('en-US', { day: '2-digit' }),
    month: parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
  };
}

function formatReadableDate(dateStr) {
  if (!dateStr) return 'Date TBA';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function CampusEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [registeredIds, setRegisteredIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cc_registered_events') || '[]');
    } catch {
      return [];
    }
  });

  // Create Event Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Tech');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [organizer, setOrganizer] = useState('Tech Club');
  const [featured, setFeatured] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const eventsQuery = query(collection(db, 'events'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      eventsQuery,
      (snapshot) => {
        const fetched = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setEvents(fetched);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading campus events:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleCreateEvent(e) {
    e.preventDefault();
    if (!title.trim() || !eventDate || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'events'), {
        title: title.trim(),
        category,
        eventDate,
        venue: venue.trim() || 'Main Auditorium',
        organizer: organizer.trim() || 'Campus Club',
        featured,
        registrations: 0,
        createdAt: serverTimestamp(),
      });

      setTitle('');
      setVenue('');
      setFeatured(false);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error creating event:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegister(eventId) {
    if (registeredIds.includes(eventId)) return;

    try {
      await updateDoc(doc(db, 'events', eventId), {
        registrations: increment(1),
      });

      const updated = [...registeredIds, eventId];
      setRegisteredIds(updated);
      localStorage.setItem('cc_registered_events', JSON.stringify(updated));
    } catch (error) {
      console.error('Error registering for event:', error);
    }
  }

  async function handleDeleteEvent(eventId) {
    try {
      await deleteDoc(doc(db, 'events', eventId));
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  }

  const featuredEvent = events.find((ev) => ev.featured) || events[0] || null;
  const totalRegistrations = events.reduce(
    (sum, ev) => sum + (Number(ev.registrations) || 0),
    0
  );
  const uniqueOrganizers = new Set(
    events.map((ev) => ev.organizer).filter(Boolean)
  ).size;

  const filteredEvents = events.filter((ev) => {
    const matchesCat =
      selectedCategory === 'All' || ev.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ev.title?.toLowerCase().includes(q) ||
      ev.venue?.toLowerCase().includes(q) ||
      ev.organizer?.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Hero Section (Inspired by Go Campus Reference Layout) */}
      <div className="bg-white rounded-3xl border border-teal-900/10 p-6 lg:p-8 shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Copy + Search + Metrics */}
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E]">
              <Sparkles className="w-3.5 h-3.5" /> Your campus, all in one place
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#173B3B] leading-tight">
              Discover & register for{' '}
              <span className="text-[#0F766E]">campus events.</span>
            </h2>

            <p className="text-sm text-[#173B3B]/70 max-w-xl leading-relaxed">
              From tech fests to cultural nights — find what&apos;s happening on campus
              and reserve your spot in seconds.
            </p>

            {/* Hero Search Bar */}
            <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#173B3B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events, clubs, venues..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10 text-sm text-[#173B3B] placeholder:text-[#173B3B]/45 focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Create Event
              </button>
            </div>

            {/* Hero Quick Metrics */}
            <div className="flex items-center gap-8 pt-2">
              <div>
                <p className="text-xl font-bold text-[#173B3B]">{events.length}</p>
                <p className="text-xs text-[#173B3B]/60">Events listed</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#173B3B]">{totalRegistrations}</p>
                <p className="text-xs text-[#173B3B]/60">Registrations</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#173B3B]">{uniqueOrganizers}</p>
                <p className="text-xs text-[#173B3B]/60">Clubs & organisers</p>
              </div>
            </div>
          </div>

          {/* Right Featured Event Card */}
          <div className="lg:col-span-5">
            {featuredEvent ? (
              <div className="rounded-2xl overflow-hidden border border-teal-900/10 bg-[#F6FAF9] shadow-xs">
                <div className="bg-gradient-to-br from-[#0F766E] to-[#115E59] p-6 text-white">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-xs">
                    Featured • {featuredEvent.category}
                  </span>
                  <h3 className="text-xl font-bold mt-4 leading-snug">
                    {featuredEvent.title}
                  </h3>
                  <p className="text-xs text-teal-100 mt-1">
                    Hosted by {featuredEvent.organizer || 'Campus Club'}
                  </p>
                </div>

                <div className="p-5 bg-white space-y-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#173B3B]/75">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0F766E]" />
                      {formatReadableDate(featuredEvent.eventDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0F766E]" />
                      {featuredEvent.venue}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-teal-900/10">
                    <div>
                      <span className="text-sm font-bold text-[#0F766E]">Free Entry</span>
                      <span className="text-xs text-[#173B3B]/55 ml-1.5">
                        • {featuredEvent.registrations || 0} going
                      </span>
                    </div>

                    {registeredIds.includes(featuredEvent.id) ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-[#CCFBF1] text-[#0F766E]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Registered
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRegister(featuredEvent.id)}
                        className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition cursor-pointer"
                      >
                        Register now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-teal-900/20 bg-[#F6FAF9] p-8 text-center">
                <p className="text-sm font-semibold text-[#173B3B]">
                  No featured event yet
                </p>
                <p className="text-xs text-[#173B3B]/60 mt-1">
                  Click <strong>+ Create Event</strong> to publish your first fest or workshop.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Events Header + Category Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h3 className="text-xl font-bold text-[#173B3B]">Upcoming events</h3>

        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-2xs'
                    : 'bg-white border border-teal-900/10 text-[#173B3B]/75 hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events 3-Column Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-8 text-center text-sm text-[#173B3B]/60">
          Loading campus events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-10 text-center">
          <p className="text-sm font-semibold text-[#173B3B]">No events found</p>
          <p className="text-xs text-[#173B3B]/60 mt-1">
            Add a new event or switch your category filter above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((ev) => {
            const badge = formatBadgeDate(ev.eventDate);
            const gradient =
              bannerGradients[ev.category] || 'from-[#0F766E] to-[#115E59]';
            const isRegistered = registeredIds.includes(ev.id);

            return (
              <div
                key={ev.id}
                className="bg-white rounded-2xl border border-teal-900/10 overflow-hidden shadow-2xs hover:border-[#0F766E]/35 transition flex flex-col justify-between"
              >
                <div>
                  {/* Card Top Banner with Floating Date Badge */}
                  <div
                    className={`relative h-32 bg-gradient-to-br ${gradient} p-4 flex flex-col justify-between`}
                  >
                    <div className="flex items-start justify-between">
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.id)}
                        title="Delete event"
                        className="p-1.5 rounded-lg bg-black/20 hover:bg-black/35 text-white/90 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="bg-white text-[#173B3B] rounded-xl px-2.5 py-1.5 text-center shadow-xs min-w-[46px]">
                        <p className="text-sm font-extrabold leading-none">{badge.day}</p>
                        <p className="text-[10px] font-bold text-[#0F766E] mt-0.5">
                          {badge.month}
                        </p>
                      </div>
                    </div>

                    <span className="self-start text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-white/20 text-white backdrop-blur-xs">
                      {ev.category}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-2.5">
                    <h4 className="font-bold text-base text-[#173B3B] line-clamp-1">
                      {ev.title}
                    </h4>

                    <div className="space-y-1 text-xs text-[#173B3B]/70">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span>{ev.venue}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span>
                          {ev.organizer || 'Campus Club'} • {ev.registrations || 0} registered
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Footer Action */}
                <div className="px-5 pb-5 pt-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#173B3B]/55">
                    {formatReadableDate(ev.eventDate)}
                  </span>

                  {isRegistered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Registered
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRegister(ev.id)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition cursor-pointer"
                    >
                      Register
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-teal-900/10 w-full max-w-md p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-[#173B3B]">Create Campus Event</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#173B3B]/60 hover:bg-[#F6FAF9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Innovate 2026 Hackathon"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                  >
                    <option value="Tech">Tech</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Workshops">Workshops</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                    Venue
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g., Main Auditorium"
                    className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                    Organiser / Club
                  </label>
                  <input
                    type="text"
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#173B3B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded border-teal-900/20 text-[#0F766E]"
                />
                Pin as Featured Hero Event
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[#173B3B]/75 hover:bg-[#F6FAF9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}