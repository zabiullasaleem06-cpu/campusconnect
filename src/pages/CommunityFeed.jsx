import { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Clock,
  Trash2,
  X,
  Megaphone,
  Filter,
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

const categories = ['All', 'Announcement', 'Event', 'Lost & Found', 'Study Resource'];

const tagStyles = {
  Announcement: 'bg-[#CCFBF1] text-[#0F766E]',
  Event: 'bg-teal-100 text-teal-800',
  'Lost & Found': 'bg-amber-100 text-amber-800',
  'Study Resource': 'bg-emerald-100 text-emerald-800',
};

export default function CommunityFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tag, setTag] = useState('Announcement');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState('Student Member');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const fetched = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setPosts(fetched);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading community feed:', error);
        setLoading(false);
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
        description: description.trim(),
        author: author.trim() || 'Student Member',
        createdAt: serverTimestamp(),
      });

      setTitle('');
      setDescription('');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error adding post:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeletePost(postId) {
    try {
      await deleteDoc(doc(db, 'posts', postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  }

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' || post.tag === selectedCategory;
    const queryLower = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !queryLower ||
      post.title?.toLowerCase().includes(queryLower) ||
      post.description?.toLowerCase().includes(queryLower) ||
      post.author?.toLowerCase().includes(queryLower);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <Megaphone className="w-3.5 h-3.5" /> Live Campus Stream
          </span>
          <h2 className="text-2xl font-bold text-[#173B3B] mt-2">
            Community Feed & Announcements
          </h2>
          <p className="text-sm text-[#173B3B]/70 mt-1">
            Filter campus updates, notices, and student posts synced in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Update
        </button>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-2xl border border-teal-900/10 p-4 shadow-2xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#173B3B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search announcements, clubs, or authors..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10 text-sm text-[#173B3B] placeholder:text-[#173B3B]/45 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-[#173B3B]/55 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-2xs'
                    : 'bg-[#F6FAF9] text-[#173B3B]/75 hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-8 text-center text-sm text-[#173B3B]/60">
          Loading community feed...
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-10 text-center">
          <p className="text-sm font-medium text-[#173B3B]">No matching updates found</p>
          <p className="text-xs text-[#173B3B]/60 mt-1">
            Try clearing your search filter or publish a new campus update.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => {
            const formattedTime = post.createdAt?.toDate
              ? post.createdAt.toDate().toLocaleString([], {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : 'Just now';

            return (
              <div
                key={post.id}
                className="bg-white rounded-2xl border border-teal-900/10 p-5 shadow-2xs hover:border-[#0F766E]/30 transition flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                      tagStyles[post.tag] || 'bg-[#CCFBF1] text-[#0F766E]'
                    }`}
                  >
                    {post.tag}
                  </span>

                  <h3 className="text-base font-semibold text-[#173B3B]">{post.title}</h3>

                  {post.description && (
                    <p className="text-sm text-[#173B3B]/75 leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  <p className="text-xs text-[#173B3B]/55 pt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{post.author || 'Student Member'}</span>
                    <span>•</span>
                    <span>{formattedTime}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeletePost(post.id)}
                  title="Delete post"
                  className="p-2 rounded-xl text-[#173B3B]/45 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Post Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-teal-900/10 w-full max-w-md p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-[#173B3B]">Publish Campus Update</h3>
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
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Category
                </label>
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
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., 3rd Sem Lab Internal Timetable Released"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Details (optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add venue, timings, or extra context..."
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Posted By
                </label>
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
                  {isSubmitting ? 'Publishing...' : 'Publish Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}