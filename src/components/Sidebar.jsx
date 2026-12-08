import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Megaphone,
  Calendar,
  Search,
  LifeBuoy,
  BookOpen,
  ShieldCheck,
  X,
} from 'lucide-react';

const navGroups = [
  {
    label: 'Overview',
    items: [{ name: 'Overview', path: '/', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Campus Hub',
    items: [
      { name: 'Community Feed', path: '/feed', icon: Megaphone },
      { name: 'Campus Events', path: '/events', icon: Calendar },
      { name: 'Lost & Found', path: '/lost-found', icon: Search },
      { name: 'Help Desk', path: '/help-desk', icon: LifeBuoy },
      { name: 'Study Resources', path: '/resources', icon: BookOpen },
    ],
  },
  {
    label: 'Evaluation',
    items: [{ name: 'Admin Panel', path: '/admin', icon: ShieldCheck }],
  },
];

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const [filterText, setFilterText] = useState('');

  const normalizedFilter = filterText.trim().toLowerCase();

  const sidebarContent = (
    <aside className="w-64 bg-white border-r border-teal-900/10 min-h-screen flex flex-col justify-between p-5 shrink-0">
      <div>
        <div className="flex items-center justify-between px-1 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center text-white font-bold text-lg shadow-sm">
              C
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-[#173B3B]">
                CampusConnect
              </h1>
              <p className="text-xs text-[#0F766E]/80 font-medium">Community Hub</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="md:hidden p-1.5 rounded-lg text-[#173B3B]/70 hover:bg-[#F6FAF9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="w-3.5 h-3.5 text-[#173B3B]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Quick jump..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-[#F6FAF9] border border-teal-900/10 text-[#173B3B] placeholder:text-[#173B3B]/45 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <nav className="space-y-5">
          {navGroups.map((group) => {
            const matchingItems = group.items.filter((item) =>
              item.name.toLowerCase().includes(normalizedFilter)
            );

            if (matchingItems.length === 0) return null;

            return (
              <div key={group.label}>
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#173B3B]/45">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {matchingItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.path}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? 'bg-[#CCFBF1] text-[#0F766E] font-semibold shadow-2xs'
                              : 'text-[#173B3B]/75 hover:bg-[#F6FAF9] hover:text-[#0F766E]'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.name}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 p-3.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <p className="text-xs font-semibold text-[#0F766E]">Pilot Status: Active</p>
        </div>
        <p className="text-[11px] text-[#173B3B]/70 mt-1 leading-relaxed">
          Community exam build • Usability & adoption tracking
        </p>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden md:block">{sidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}