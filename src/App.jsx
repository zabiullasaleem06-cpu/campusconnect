import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import CommunityFeed from './pages/CommunityFeed';
import CampusEvents from './pages/CampusEvents';
import LostAndFound from './pages/LostandFound';
import HelpDesk from './pages/HelpDesk';
import StudyResources from './pages/StudyResources';
import AdminPanel from './pages/AdminPanel';
function PlaceholderPage({ title }) {
  return (
    <div className="bg-white rounded-2xl border border-teal-900/10 p-8">
      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E]">
        Module Ready for Firestore
      </span>
      <h2 className="text-xl font-bold text-[#173B3B] mt-3">{title}</h2>
      <p className="text-sm text-[#173B3B]/70 mt-1">
        Ready to build using our reference layout and Cloud Firestore.
      </p>
    </div>
  );
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#F6FAF9] text-[#173B3B]">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <div className="md:hidden sticky top-0 z-30 bg-white border-b border-teal-900/10 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0F766E] flex items-center justify-center text-white font-bold text-sm">
                C
              </div>
              <span className="font-bold text-base text-[#173B3B]">CampusConnect</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 rounded-xl border border-teal-900/10 text-[#173B3B] hover:bg-[#F6FAF9] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <main className="flex-1 p-6 lg:p-10 max-w-6xl w-full mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/feed" element={<CommunityFeed />} />
              <Route path="/events" element={<CampusEvents />} />
              <Route path="/lost-found" element={<LostAndFound />} />
              <Route path="/help-desk" element={<HelpDesk />} />
              <Route path="/resources" element={<StudyResources />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}