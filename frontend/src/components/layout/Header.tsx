import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { setSearchOpen, toggleMobileSidebar, setTheme, type Theme } from '../../store/uiSlice';
import { toggleFocusMode } from '../../store/uiSlice';
import { Search, Bell, Menu, Palette, Eye, EyeOff, Download, X, Languages } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const THEMES: { id: Theme; label: string; color: string }[] = [
  { id: 'default', label: 'S9 Blue', color: '#3B82F6' },
  { id: 'diamond', label: 'Diamond', color: '#E2E8F0' },
  { id: 'midnight', label: 'Midnight', color: '#8B5CF6' },
  { id: 'gold', label: 'Gold', color: '#F59E0B' },
  { id: 'forest', label: 'Forest', color: '#10B981' },
  { id: 'indigo', label: 'Royal', color: '#6366F1' },
  { id: 'editorial', label: 'Editorial', color: '#1D4ED8' },
  { id: 'ocean', label: 'Ocean', color: '#06B6D4' },
  { id: 'crimson', label: 'Crimson', color: '#EF4444' },
  { id: 'sakura', label: 'Sakura', color: '#EC4899' },
  { id: 'cyberpunk', label: 'Cyber', color: '#22C55E' },
  { id: 'arctic', label: 'Arctic', color: '#0EA5E9' },
  { id: 'terracotta', label: 'Terra', color: '#D97706' },
  { id: 'vintage', label: 'Vintage', color: '#78350F' },
  { id: 'mars', label: 'Mars', color: '#EA580C' },
  { id: 'sage', label: 'Sage', color: '#10B981' },
  { id: 'contrast', label: 'Contrast', color: '#000000' },
  { id: 'amethyst', label: 'Amethyst', color: '#A855F7' },
  { id: 'sunset', label: 'Sunset', color: '#F97316' },
  { id: 'deepsea', label: 'Deep Sea', color: '#0369A1' },
  { id: 'obsidian', label: 'Obsidian', color: '#000000' },
];

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: '\u0939\u093f\u0902\u0926\u0940' },
  { code: 'ta', label: 'Tamil', native: '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd' },
  { code: 'te', label: 'Telugu', native: '\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41' },
  { code: 'bn', label: 'Bengali', native: '\u09ac\u09be\u0982\u09b2\u09be' },
  { code: 'mr', label: 'Marathi', native: '\u092e\u0930\u093e\u0920\u0940' },
  { code: 'gu', label: 'Gujarati', native: '\u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0' },
  { code: 'kn', label: 'Kannada', native: '\u0c95\u0ca8\u0ccd\u0ca8\u0ca1' },
  { code: 'ml', label: 'Malayalam', native: '\u0d2e\u0d32\u0d2f\u0d3e\u0d33\u0d02' },
  { code: 'pa', label: 'Punjabi', native: '\u0a2a\u0a70\u0a1c\u0a3e\u0a2c\u0a40' },
  { code: 'ur', label: 'Urdu', native: '\u0627\u0631\u062f\u0648' },
  { code: 'or', label: 'Odia', native: '\u0b13\u0b21\u0b3c\u0b3f\u0b06' },
  { code: 'ar', label: 'Arabic', native: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' },
  { code: 'zh', label: 'Chinese', native: '\u4e2d\u6587' },
  { code: 'es', label: 'Spanish', native: 'Espa\u00f1ol' },
  { code: 'fr', label: 'French', native: 'Fran\u00e7ais' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'pt', label: 'Portuguese', native: 'Portugu\u00eas' },
  { code: 'ru', label: 'Russian', native: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439' },
  { code: 'ja', label: 'Japanese', native: '\u65e5\u672c\u8a9e' },
  { code: 'ko', label: 'Korean', native: '\ud55c\uad6d\uc5b4' },
  { code: 'sw', label: 'Swahili', native: 'Kiswahili' },
  { code: 'tr', label: 'Turkish', native: 'T\u00fcrk\u00e7e' },
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia' },
];

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { sidebarCollapsed, focusModeActive, theme } = useSelector((s: RootState) => s.ui);
  const [searchVal, setSearchVal] = useState('');
  const [showThemes, setShowThemes] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showLangs, setShowLangs] = useState(false);
  const [currentLang, setCurrentLang] = useState(() => localStorage.getItem('app_language') || 'en');
  const searchRef = useRef<HTMLInputElement>(null);

  const handleLangChange = (code: string) => {
    setCurrentLang(code);
    localStorage.setItem('app_language', code);
    setShowLangs(false);
  };

  const notifications = [
    { id: 1, text: '3 new articles in your categories', time: '2m ago', unread: true },
    { id: 2, text: 'Flashcard review: 14 cards due today', time: '1h ago', unread: true },
    { id: 3, text: 'Breaking: ISRO test successful', time: '2h ago', unread: false },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchVal)}`);
    }
  };

  return (
    <header className={`app-header ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Mobile menu button */}
      <button
        className="md:hidden p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))]"
        onClick={() => dispatch(toggleMobileSidebar())}
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-lg relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" size={15} />
          <input
            ref={searchRef}
            value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
            type="text"
            placeholder="Search news, topics, people... (⌘K)"
            className="input-field pl-9 pr-4 py-2 text-sm h-9"
            onFocus={() => dispatch(setSearchOpen(true))}
            onBlur={() => dispatch(setSearchOpen(false))}
          />
          {searchVal && (
            <button
              type="button"
              onClick={() => setSearchVal('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </form>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        {/* Focus Mode */}
        <button
          onClick={() => dispatch(toggleFocusMode())}
          className={`p-2 rounded-lg transition-colors tooltip ${focusModeActive ? 'text-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.1)]' : 'text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--bg-elevated))]'}`}
          data-tooltip="Focus Mode"
        >
          {focusModeActive ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => { setShowLangs(!showLangs); setShowThemes(false); setShowNotifs(false); }}
            className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] transition-colors tooltip flex items-center gap-1"
            data-tooltip="Switch Language"
          >
            <Languages size={16} />
            <span className="text-[10px] font-bold uppercase">{currentLang}</span>
          </button>

          {showLangs && (
            <div className="absolute right-0 top-full mt-2 w-64 glass-card p-3 z-50 animate-scale-in">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-3">App Language</p>
              <div className="max-h-72 overflow-y-auto space-y-0.5 no-scrollbar">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => handleLangChange(lang.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                      currentLang === lang.code
                        ? 'bg-[hsl(var(--clr-primary)/0.1)] text-[hsl(var(--clr-primary))] font-bold'
                        : 'text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--bg-elevated))]'
                    }`}
                  >
                    <span>{lang.label}</span>
                    <span className="text-xs text-[hsl(var(--text-muted))]">{lang.native}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme Switcher */}
        <div className="relative">
          <button
            onClick={() => { setShowThemes(!showThemes); setShowNotifs(false); }}
            className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] transition-colors tooltip"
            data-tooltip="Diamond Theme Gallery"
          >
            <Palette size={16} />
          </button>

          {showThemes && (
            <div className="absolute right-0 top-full mt-2 w-72 glass-card p-4 z-50 animate-scale-in">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-4">Diamond Theme Gallery</p>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => { dispatch(setTheme(t.id)); setShowThemes(false); }}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all border ${theme === t.id ? 'bg-[hsl(var(--clr-primary)/0.1)] border-[hsl(var(--clr-primary)/0.4)] ring-1 ring-[hsl(var(--clr-primary)/0.4)]' : 'hover:bg-[hsl(var(--bg-elevated))] border-transparent'}`}
                  >
                    <div className="w-8 h-8 rounded-full shadow-sm flex items-center justify-center text-[10px]" style={{ background: t.color }}>
                      {theme === t.id && <span className="text-white drop-shadow-md">✓</span>}
                    </div>
                    <span className="text-[10px] font-medium text-center line-clamp-1">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* PWA Download */}
        <button
          className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] transition-colors tooltip hidden md:flex"
          data-tooltip="Install App"
          onClick={() => {
            const win = window as Window & { __pwaInstallPrompt?: { prompt: () => void } };
            const prompt = win.__pwaInstallPrompt;
            if (prompt) { prompt.prompt(); }
            else { alert('To install: Click the browser menu → Add to Home Screen / Install App'); }
          }}
        >
          <Download size={16} />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifs(!showNotifs); setShowThemes(false); }}
            className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] transition-colors relative"
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[hsl(var(--clr-danger))] rounded-full pulse-glow" />
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-full mt-2 w-72 glass-card p-3 z-50 animate-scale-in">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">Notifications</p>
                <button className="text-[10px] text-[hsl(var(--clr-primary))]">Mark all read</button>
              </div>
              <div className="space-y-2">
                {notifications.map(n => (
                  <div key={n.id} className={`p-3 rounded-lg ${n.unread ? 'bg-[hsl(var(--clr-primary)/0.08)]' : 'bg-[hsl(var(--bg-elevated))]'} cursor-pointer hover:opacity-80 transition-opacity`}>
                    <p className="text-xs text-[hsl(var(--text-primary))]">{n.text}</p>
                    <p className="text-[10px] text-[hsl(var(--text-muted))] mt-1">{n.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
