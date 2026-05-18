import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { toggleSidebar, toggleMobileSidebar } from '../../store/uiSlice';
import { logout } from '../../store/authSlice';
import { api } from '../../api/client';
import {
  LayoutDashboard, BookOpen, Briefcase, GraduationCap, Brain,
  Users, Newspaper, ChevronLeft, ChevronRight,
  Zap, BookMarked, TrendingUp, Mic, Compass, Map,
  Settings, LogOut, Star, Coffee, Globe, Shield, X, Crown, Terminal, MessageSquare,
  BarChart2, Library, Activity, MapPin, History, FileText, User
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    label: 'Core',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', badge: null },
      { to: '/pricing', icon: Crown, label: 'Unlock Diamond', badge: 'PRO' },
      { to: '/explore', icon: Globe, label: 'Explore', badge: null },
      { to: '/trending', icon: TrendingUp, label: 'Trending', badge: '🔥' },
      { to: '/trending/local', icon: MapPin, label: 'Local Trending', badge: 'LIVE' },
      { to: '/trending/global', icon: Globe, label: 'Global Trending', badge: '🌍' },
      { to: '/today', icon: Coffee, label: "Today's Special", badge: 'New' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/categories', icon: BookOpen, label: 'Categories', badge: null },
      { to: '/sources', icon: Newspaper, label: 'Sources', badge: null },
      { to: '/credibility/demo', icon: Shield, label: 'Credibility', badge: null },
      { to: '/assistant', icon: Brain, label: 'AI Assistant', badge: 'AI' },
    ],
  },
  {
    label: 'Diamond Services',
    items: [
      { to: '/services/counselor', icon: MessageSquare, label: 'Counselor', badge: null },
      { to: '/services/discovery', icon: Compass, label: 'Discovery', badge: null },
      { to: '/services/syllabus', icon: Map, label: 'Syllabus', badge: null },
      { to: '/services/briefing', icon: Mic, label: 'Briefing', badge: 'New' },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { to: '/workspace', icon: Briefcase, label: 'My Workspace', badge: null },
      { to: '/workspace/notes', icon: BookMarked, label: 'Notes', badge: null },
      { to: '/workspace/flashcards', icon: Zap, label: 'Flashcards', badge: '14 due' },
    ],
  },
  {
    label: 'Exam & Learn',
    items: [
      { to: '/exam', icon: GraduationCap, label: 'Exam Hub', badge: null },
      { to: '/knowledge', icon: Star, label: 'Knowledge Hub', badge: null },
      { to: '/journalism', icon: Newspaper, label: 'Journalism Hub', badge: null },
      { to: '/teacher', icon: FileText, label: 'Teacher Hub', badge: null },
    ],
  },
  {
    label: 'Community',
    items: [
      { to: '/social', icon: Users, label: 'Social Groups', badge: null },
    ],
  },
  {
    label: 'Markets & Finance',
    items: [
      { to: '/market', icon: BarChart2, label: 'Share Market', badge: '📈' },
    ],
  },
  {
    label: 'Resources',
    items: [
      { to: '/library', icon: Library, label: 'Free Library', badge: 'Free' },
      { to: '/sports', icon: Activity, label: 'Sports', badge: '🏆' },
      { to: '/history', icon: History, label: 'History', badge: null },
      { to: '/profile', icon: User, label: 'My Profile', badge: null },
    ],
  },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { sidebarCollapsed, sidebarMobileOpen } = useSelector((s: RootState) => s.ui);
  const { user } = useSelector((s: RootState) => s.auth);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [realStreak, setRealStreak] = useState<number>(0);

  useEffect(() => {
    if (user) {
      api.analytics.getSummary().then(data => setRealStreak(data.streak || 0)).catch(console.error);
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const isCollapsed = sidebarCollapsed;

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => dispatch(toggleMobileSidebar())}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${sidebarMobileOpen ? 'mobile-open' : ''}`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[hsl(var(--border-subtle))]">
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0 glow-primary">
            <span className="text-white font-bold text-sm">S9</span>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-sm text-[hsl(var(--text-primary))] truncate">Shesh9094</h1>
              <p className="text-[10px] text-[hsl(var(--text-muted))] truncate">AI Intelligence Platform</p>
            </div>
          )}
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-1.5 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] transition-colors shrink-0 hidden md:flex"
            aria-label="Toggle sidebar"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
          {sidebarMobileOpen && (
            <button
              onClick={() => dispatch(toggleMobileSidebar())}
              className="p-1.5 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] md:hidden"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* User pill */}
        {!isCollapsed && (
          <div
            onClick={() => navigate('/profile')}
            className="mx-3 mt-3 p-3 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center gap-3 cursor-pointer hover:border-[hsl(var(--clr-primary)/0.5)] transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-linear-to-br from-emerald-400 to-blue-500 flex items-center justify-center text-white font-bold text-xs shrink-0 group-hover:scale-110 transition-transform">
              {user?.full_name?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[hsl(var(--text-primary))] truncate group-hover:text-[hsl(var(--clr-primary))] transition-colors">{user?.full_name || 'Aspirant'}</p>
              <p className="text-[10px] text-[hsl(var(--text-muted))] truncate">🔥 {realStreak} day streak</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-5">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              {!isCollapsed && (
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-2 px-2">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <div
                    key={item.to}
                    className="relative"
                    onMouseEnter={() => setHoveredItem(item.to)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `sidebar-nav-item ${isActive ? 'active' : ''}`
                      }
                      onClick={() => sidebarMobileOpen && dispatch(toggleMobileSidebar())}
                    >
                      <item.icon size={16} className="shrink-0" />
                      {!isCollapsed && (
                        <>
                          <span className="flex-1">{item.label}</span>
                          {item.badge && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                              item.badge === 'AI' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                              item.badge === 'New' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                              item.badge === 'Free' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                              item.badge === 'LIVE' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                              'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] border border-[hsl(var(--border-subtle))]'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>

                    {/* Collapsed tooltip */}
                    {isCollapsed && hoveredItem === item.to && (
                      <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-default))] rounded-lg px-3 py-2 shadow-xl whitespace-nowrap pointer-events-none">
                        <span className="text-xs font-medium text-[hsl(var(--text-primary))]">{item.label}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="px-3 py-4 border-t border-[hsl(var(--border-subtle))] space-y-0.5">
          {user?.isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''} border border-blue-500/30 bg-blue-500/5 mb-2`}>
              <Terminal size={16} className="text-blue-400" />
              {!isCollapsed && <span className="text-blue-400 font-bold">Founder Portal</span>}
            </NavLink>
          )}
          <NavLink to="/settings" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
            <Settings size={16} />
            {!isCollapsed && <span>Settings</span>}
          </NavLink>
          <button className="sidebar-nav-item w-full" onClick={handleLogout}>
            <LogOut size={16} />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
