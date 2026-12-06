import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';

function PlaceholderPage({ title }) {
  return (
    <div className="bg-white rounded-2xl border border-teal-900/10 p-8">
      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E]">
        Module Ready for Firestore
      </span>
      <h2 className="text-xl font-bold text-[#173B3B] mt-3">{title}</h2>
      <p className="text-sm text-[#173B3B]/70 mt-1">
        Next step: Connect Firebase Authentication and Cloud Firestore collections here.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#F6FAF9] text-[#173B3B]">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-10 max-w-6xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/feed" element={<PlaceholderPage title="Community Feed & Announcements" />} />
            <Route path="/events" element={<PlaceholderPage title="Campus Events" />} />
            <Route path="/lost-found" element={<PlaceholderPage title="Lost & Found" />} />
            <Route path="/help-desk" element={<PlaceholderPage title="Student Help Desk" />} />
            <Route path="/resources" element={<PlaceholderPage title="Study Resources" />} />
            <Route path="/admin" element={<PlaceholderPage title="Admin & Evaluation Dashboard" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}