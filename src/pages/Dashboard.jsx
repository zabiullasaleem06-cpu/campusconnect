import { useEffect, useState } from 'react';
import { Megaphone, Calendar, Search, LifeBuoy, ArrowUpRight, Clock, X } from 'lucide-react';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const stats = [
  { label: 'Active Announcements', value: '12', change: '+3 today', icon: Megaphone },
  { label: 'Upcoming Events', value: '5', change: 'This week', icon: Calendar },
  { label: 'Lost & Found Items', value: '8', change: '3 returned', icon: Search },
  { label: 'Open Help Tickets', value: '4', change: 'Avg 2h reply', icon: LifeBuoy },
];

export default function Dashboard() {
  const [updates, setUpdates] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tag, setTag] = useState('Announcement');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('Student Member');

  useEffect(() => {
    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const fetchedPosts = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUpdates(fetchedPosts);
        setLoadingPosts(false);
      },
      (error) => {
        console.error('Error listening to Firestore posts:', error);
        setLoadingPosts(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'posts'), {
        tag,
        title: title.trim(),
        author: author.trim() || 'Student Member',
        createdAt: serverTimestamp(),
      });

      setTitle('');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error creating post in Firestore:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#173B3B]">Welcome back to CampusConnect</h2>
          <p className="text-sm text-[#173B3B]/70 mt-1">
            Centralized updates, academic resources, and student support in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
        >
          + New Post
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white p-5 rounded-2xl border border-teal-900/10 shadow-xs hover:border-[#0F766E]/30 transition"
            >
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-xs font-medium text-[#0F766E] bg-[#F6FAF9] px-2.5 py-1 rounded-full">
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-[#173B3B] mt-4">{stat.value}</p>
              <p className="text-xs text-[#173B3B]/70 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-teal-900/10 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-base text-[#173B3B]">Recent Campus Activity</h3>
          <span className="text-xs font-medium text-[#0F766E] flex items-center gap-1 cursor-pointer hover:underline">
            View all <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        {loadingPosts ? (
          <p className="text-sm text-[#173B3B]/60 py-4">Loading campus posts...</p>
        ) : updates.length === 0 ? (
          <p className="text-sm text-[#173B3B]/60 py-4">
            No posts yet. Click <strong>+ New Post</strong> to publish the first update!
          </p>
        ) : (
          <div className="divide-y divide-teal-900/10">
            {updates.map((item) => {
              const formattedTime = item.createdAt?.toDate
                ? item.createdAt.toDate().toLocaleString([], {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'Just now';

              return (
                <div
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#CCFBF1] text-[#0F766E] mb-1.5">
                      {item.tag}
                    </span>
                    <h4 className="text-sm font-medium text-[#173B3B]">{item.title}</h4>
                    <p className="text-xs text-[#173B3B]/60 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.author || 'Student Member'} • {formattedTime}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-teal-900/10 w-full max-w-md p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-[#173B3B]">Create New Campus Post</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#173B3B]/60 hover:bg-[#F6FAF9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">Category</label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="Announcement">Announcement</option>
                  <option value="Event">Event</option>
                  <option value="Lost & Found">Lost & Found</option>
                  <option value="Study Resource">Study Resource</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">Title / Details</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Lost blue water bottle near library"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">Posted By</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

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
                  {isSubmitting ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}