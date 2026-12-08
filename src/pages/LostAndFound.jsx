import { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  MapPin,
  Calendar,
  CheckCircle2,
  RotateCcw,
  Trash2,
  X,
  PackageSearch,
  ImagePlus,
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

const statusFilters = ['All', 'Lost', 'Found', 'Returned'];
const itemCategories = [
  'All Categories',
  'Electronics',
  'ID & Keys',
  'Books & Notes',
  'Bags & Accessories',
  'Other',
];

const statusBadgeStyles = {
  Lost: 'bg-rose-100 text-rose-700 border border-rose-200',
  Found: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  Returned: 'bg-slate-200 text-slate-700 border border-slate-300',
};

function formatPostDate(timestamp) {
  if (!timestamp?.toDate) return 'Just now';
  return timestamp.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function compressImageToDataUrl(file, maxWidth = 800, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function LostAndFound() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  // Inline Form Drawer State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [status, setStatus] = useState('Lost');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [postedBy, setPostedBy] = useState('Student Member');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageError, setImageError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const itemsQuery = query(
      collection(db, 'lost_and_found'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const fetched = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setItems(fetched);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading lost & found items:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageError('');
    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      if (compressed.length > 750000) {
        setImageError('Image is still slightly large—please pick a smaller photo.');
        return;
      }
      setImageDataUrl(compressed);
    } catch (error) {
      console.error('Error processing image:', error);
      setImageError('Could not process this image.');
    }
  }

  function resetForm() {
    setItemName('');
    setLocation('');
    setDescription('');
    setContactInfo('');
    setImageDataUrl('');
    setImageError('');
  }

  async function handleCreateItem(e) {
    e.preventDefault();
    if (!itemName.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'lost_and_found'), {
        status,
        itemName: itemName.trim(),
        category,
        location: location.trim() || 'Main Block',
        description: description.trim(),
        contactInfo: contactInfo.trim(),
        postedBy: postedBy.trim() || 'Student Member',
        imageUrl: imageDataUrl || '',
        createdAt: serverTimestamp(),
      });

      resetForm();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error creating lost/found item:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleReturned(item) {
    const nextStatus = item.status === 'Returned' ? 'Found' : 'Returned';
    try {
      await updateDoc(doc(db, 'lost_and_found', item.id), {
        status: nextStatus,
      });
    } catch (error) {
      console.error('Error updating item status:', error);
    }
  }

  async function handleDeleteItem(itemId) {
    try {
      await deleteDoc(doc(db, 'lost_and_found', itemId));
    } catch (error) {
      console.error('Error deleting lost/found item:', error);
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesStatus =
      selectedStatus === 'All' || item.status === selectedStatus;
    const matchesCategory =
      selectedCategory === 'All Categories' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.itemName?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q);

    return matchesStatus && matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <PackageSearch className="w-3.5 h-3.5" /> Campus Recovery Board
          </span>
          <h2 className="text-2xl font-bold text-[#173B3B] mt-2">
            Lost &amp; Found
          </h2>
          <p className="text-sm text-[#173B3B]/70 mt-1">
            Report missing items or log found belongings across blocks, labs, and the library.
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
              <Plus className="w-4 h-4" /> Post Item
            </>
          )}
        </button>
      </div>

      {/* Inline Collapsible Post Form */}
      {isFormOpen && (
        <div className="bg-white rounded-2xl border-2 border-[#0F766E]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#173B3B]">
              Post Lost or Found Item
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 rounded-lg text-[#173B3B]/60 hover:bg-[#F6FAF9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateItem} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="Lost">Lost</option>
                  <option value="Found">Found</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm bg-[#F6FAF9] focus:outline-none focus:border-[#0F766E]"
                >
                  {itemCategories
                    .filter((c) => c !== 'All Categories')
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g., Casio FX-991ES Calculator"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Campus Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Electronics Lab 2"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Contact / Handover Info
                </label>
                <input
                  type="text"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="e.g., Library Desk / Roll no."
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Posted By
                </label>
                <input
                  type="text"
                  value={postedBy}
                  onChange={(e) => setPostedBy(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            {/* Image Upload Row + Description */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
              <div>
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Add Photo (optional)
                </label>
                <label className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-[#0F766E]/40 bg-[#F6FAF9] hover:bg-[#CCFBF1]/40 px-3 py-2 text-xs font-semibold text-[#0F766E] transition cursor-pointer">
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {imageDataUrl ? 'Change Photo' : 'Choose Image'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {imageDataUrl && (
                  <div className="mt-2 flex items-center gap-2.5 bg-[#F6FAF9] p-2 rounded-xl border border-teal-900/10">
                    <img
                      src={imageDataUrl}
                      alt="Selected preview"
                      className="w-12 h-12 rounded-lg object-cover border border-teal-900/10"
                    />
                    <button
                      type="button"
                      onClick={() => setImageDataUrl('')}
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {imageError && (
                  <p className="text-[11px] text-rose-600 mt-1">{imageError}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#173B3B] mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Color, brand, stickers, or identifying details..."
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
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
                {isSubmitting ? 'Posting...' : 'Publish Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter Card */}
      <div className="bg-white rounded-2xl border border-teal-900/10 p-4 shadow-2xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#173B3B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Try: "scientific calculator near lab" or "ID card in library"'
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10 text-sm text-[#173B3B] placeholder:text-[#173B3B]/45 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Status Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            {statusFilters.map((st) => {
              const active = selectedStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedStatus(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-2xs'
                      : 'bg-[#F6FAF9] text-[#173B3B]/75 hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]'
                  }`}
                >
                  {st === 'All' ? 'All Items' : st}
                </button>
              );
            })}
          </div>

          {/* Category Select */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-teal-900/15 bg-[#F6FAF9] px-3 py-1.5 text-xs font-semibold text-[#173B3B] focus:outline-none focus:border-[#0F766E]"
          >
            {itemCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Item Cards Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-8 text-center text-sm text-[#173B3B]/60">
          Loading lost &amp; found items...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-teal-900/10 p-10 text-center">
          <p className="text-sm font-semibold text-[#173B3B]">
            No items match your search
          </p>
          <p className="text-xs text-[#173B3B]/60 mt-1">
            Click <strong>+ Post Item</strong> to report a lost or found item on campus.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isReturned = item.status === 'Returned';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-teal-900/10 overflow-hidden shadow-2xs hover:border-[#0F766E]/35 transition flex flex-col justify-between"
              >
                <div>
                  {/* Top Visual Header Banner or Uploaded Photo */}
                  {item.imageUrl ? (
                    <div className="relative h-36 bg-[#F6FAF9] border-b border-teal-900/5">
                      <img
                        src={item.imageUrl}
                        alt={item.itemName}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        title="Delete listing"
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/50 hover:bg-rose-600 text-white transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="h-28 bg-gradient-to-br from-[#CCFBF1]/70 via-[#F6FAF9] to-teal-100/70 p-4 flex items-start justify-between border-b border-teal-900/5">
                      <div className="w-11 h-11 rounded-2xl bg-white border border-teal-900/10 flex items-center justify-center text-[#0F766E] shadow-2xs">
                        <PackageSearch className="w-5 h-5" />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        title="Delete listing"
                        className="p-1.5 rounded-lg bg-white/80 hover:bg-rose-50 text-[#173B3B]/50 hover:text-rose-600 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Card Details */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full ${
                          statusBadgeStyles[item.status] ||
                          'bg-[#CCFBF1] text-[#0F766E]'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-xs font-medium text-[#173B3B]/60">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#173B3B] line-clamp-1">
                      {item.itemName}
                    </h3>

                    {item.description && (
                      <p className="text-xs text-[#173B3B]/75 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}

                    <div className="pt-1 space-y-1 text-xs text-[#173B3B]/70">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span>{item.location || 'Campus Premises'}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span>
                          {formatPostDate(item.createdAt)} •{' '}
                          {item.postedBy || 'Student Member'}
                        </span>
                      </p>
                    </div>

                    {item.contactInfo && (
                      <p className="text-[11px] font-medium text-[#0F766E] bg-[#F6FAF9] px-2.5 py-1.5 rounded-lg border border-teal-900/10">
                        Contact: {item.contactInfo}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Footer Toggle */}
                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-teal-900/5">
                  <span className="text-[11px] font-medium text-[#173B3B]/50">
                    {isReturned ? 'Case closed' : 'Active listing'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleReturned(item)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      isReturned
                        ? 'bg-[#F6FAF9] hover:bg-[#CCFBF1]/60 text-[#173B3B]/75 border border-teal-900/10'
                        : 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                    }`}
                  >
                    {isReturned ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" /> Reopen
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Returned
                      </>
                    )}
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