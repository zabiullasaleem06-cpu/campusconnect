import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Megaphone,
  Calendar,
  Search,
  LifeBuoy,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';

const navItems = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Community Feed', path: '/feed', icon: Megaphone },
  { name: 'Campus Events', path: '/events', icon: Calendar },
  { name: 'Lost & Found', path: '/lost-found', icon: Search },
  { name: 'Help Desk', path: '/help-desk', icon: LifeBuoy },
  { name: 'Study Resources', path: '/resources', icon: BookOpen },
  { name: 'Admin Panel', path: '/admin', icon: ShieldCheck },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-teal-900/10 min-h-screen flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center text-white font-bold text-lg shadow-sm">
            C
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-[#173B3B]">CampusConnect</h1>
            <p className="text-xs text-teal-700/70">College Community Hub</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#CCFBF1] text-[#0F766E] font-semibold'
                      : 'text-[#173B3B]/75 hover:bg-[#F6FAF9] hover:text-[#0F766E]'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F6FAF9] border border-teal-900/10">
        <p className="text-xs font-semibold text-[#0F766E]">Pilot Status: Active</p>
        <p className="text-[11px] text-[#173B3B]/70 mt-0.5">
          Tracking usability & resolution efficiency
        </p>
      </div>
    </aside>
  );
}