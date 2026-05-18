import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import { Search, Languages, Check, ChevronDown } from 'lucide-react';
import type { StepProps } from '../../../types';

const ALL_LANGUAGES = [
  // Indian Languages (prioritized for SHESH9094's primary market)
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', region: 'Global' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी', flag: '🇮🇳', region: 'India' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳', region: 'India' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳', region: 'India' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳', region: 'India' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', region: 'India' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳', region: 'India' },
  { code: 'ur', name: 'Urdu', native: 'اردو', flag: '🇵🇰', region: 'South Asia' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳', region: 'India' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳', region: 'India' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', flag: '🇮🇳', region: 'India' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳', region: 'India' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', flag: '🇮🇳', region: 'India' },
  { code: 'mai', name: 'Maithili', native: 'मैथिली', flag: '🇮🇳', region: 'India' },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', flag: '🇮🇳', region: 'India' },
  // Major World Languages
  { code: 'zh', name: 'Chinese (Mandarin)', native: '普通话', flag: '🇨🇳', region: 'Asia' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', native: '繁體中文', flag: '🇹🇼', region: 'Asia' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵', region: 'Asia' },
  { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷', region: 'Asia' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦', region: 'Middle East' },
  { code: 'fa', name: 'Persian (Farsi)', native: 'فارسی', flag: '🇮🇷', region: 'Middle East' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', flag: '🇹🇷', region: 'Europe/Asia' },
  { code: 'he', name: 'Hebrew', native: 'עברית', flag: '🇮🇱', region: 'Middle East' },
  // European Languages
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', region: 'Europe/Americas' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', region: 'Europe/Africa' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪', region: 'Europe' },
  { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇧🇷', region: 'Europe/Americas' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺', region: 'Europe/Asia' },
  { code: 'it', name: 'Italian', native: 'Italiano', flag: '🇮🇹', region: 'Europe' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands', flag: '🇳🇱', region: 'Europe' },
  { code: 'pl', name: 'Polish', native: 'Polski', flag: '🇵🇱', region: 'Europe' },
  { code: 'uk', name: 'Ukrainian', native: 'Українська', flag: '🇺🇦', region: 'Europe' },
  { code: 'sv', name: 'Swedish', native: 'Svenska', flag: '🇸🇪', region: 'Europe' },
  { code: 'no', name: 'Norwegian', native: 'Norsk', flag: '🇳🇴', region: 'Europe' },
  { code: 'da', name: 'Danish', native: 'Dansk', flag: '🇩🇰', region: 'Europe' },
  { code: 'fi', name: 'Finnish', native: 'Suomi', flag: '🇫🇮', region: 'Europe' },
  { code: 'el', name: 'Greek', native: 'Ελληνικά', flag: '🇬🇷', region: 'Europe' },
  { code: 'cs', name: 'Czech', native: 'Čeština', flag: '🇨🇿', region: 'Europe' },
  { code: 'ro', name: 'Romanian', native: 'Română', flag: '🇷🇴', region: 'Europe' },
  { code: 'hu', name: 'Hungarian', native: 'Magyar', flag: '🇭🇺', region: 'Europe' },
  // African Languages
  { code: 'sw', name: 'Swahili', native: 'Kiswahili', flag: '🇹🇿', region: 'Africa' },
  { code: 'ha', name: 'Hausa', native: 'Hausa', flag: '🇳🇬', region: 'Africa' },
  { code: 'yo', name: 'Yoruba', native: 'Yorùbá', flag: '🇳🇬', region: 'Africa' },
  { code: 'ig', name: 'Igbo', native: 'Igbo', flag: '🇳🇬', region: 'Africa' },
  { code: 'am', name: 'Amharic', native: 'አማርኛ', flag: '🇪🇹', region: 'Africa' },
  { code: 'so', name: 'Somali', native: 'Soomaali', flag: '🇸🇴', region: 'Africa' },
  // South/Southeast Asian Languages
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩', region: 'SEA' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu', flag: '🇲🇾', region: 'SEA' },
  { code: 'th', name: 'Thai', native: 'ภาษาไทย', flag: '🇹🇭', region: 'SEA' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳', region: 'SEA' },
  { code: 'my', name: 'Burmese', native: 'မြန်မာဘာသာ', flag: '🇲🇲', region: 'SEA' },
  { code: 'km', name: 'Khmer', native: 'ភាសាខ្មែរ', flag: '🇰🇭', region: 'SEA' },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', flag: '🇳🇵', region: 'South Asia' },
  { code: 'si', name: 'Sinhala', native: 'සිංහල', flag: '🇱🇰', region: 'South Asia' },
];

const POPULAR_LANGS = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'zh', 'ar', 'es', 'fr', 'de'];

const LanguagePreference: React.FC<StepProps> = ({ onNext, onBack, data }) => {
  const [selected, setSelected] = useState(data.language || 'en');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!query) return ALL_LANGUAGES;
    const q = query.toLowerCase();
    return ALL_LANGUAGES.filter(l =>
      l.name.toLowerCase().includes(q) ||
      l.native.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  }, [query]);

  const popularLangs = ALL_LANGUAGES.filter(l => POPULAR_LANGS.includes(l.code));
  const selectedLang = ALL_LANGUAGES.find(l => l.code === selected);

  const handleConfirm = () => {
    onNext({ language: selectedLang?.name || 'English' });
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="text-center">
        <div className="w-14 h-14 bg-linear-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Languages size={28} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">App Language</h2>
        <p className="text-[hsl(var(--text-muted))] mt-2 text-sm">
          Choose the language for news summaries, AI responses, and the entire interface
        </p>
      </div>

      {/* Popular Languages */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-3">Popular</p>
        <div className="grid grid-cols-2 gap-2">
          {popularLangs.slice(0, 8).map(l => (
            <button
              key={l.code}
              onClick={() => setSelected(l.code)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left ${
                selected === l.code
                  ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.08)]'
                  : 'border-white/5 bg-[hsl(var(--bg-elevated))] hover:border-white/15'
              }`}
            >
              <span className="text-xl">{l.flag}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[hsl(var(--text-primary))] truncate">{l.name}</p>
                <p className="text-[10px] text-[hsl(var(--text-muted))] truncate">{l.native}</p>
              </div>
              {selected === l.code && <Check size={12} className="text-[hsl(var(--clr-primary))] shrink-0" />}
            </button>
          ))}
        </div>
      </div>

      {/* Full Language Dropdown */}
      <div className="relative">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-3">All Languages</p>
        <button
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border-2 border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] hover:border-[hsl(var(--clr-primary)/0.5)] transition-all"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{selectedLang?.flag || '🌐'}</span>
            <div>
              <p className="font-bold text-[hsl(var(--text-primary))] text-sm">{selectedLang?.name || 'Select Language'}</p>
              <p className="text-xs text-[hsl(var(--text-muted))]">{selectedLang?.native}</p>
            </div>
          </div>
          <ChevronDown size={18} className={`text-[hsl(var(--text-muted))] transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="p-3 border-b border-[hsl(var(--border-subtle))]">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[hsl(var(--bg-elevated))]">
                <Search size={16} className="text-[hsl(var(--text-muted))]" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search language..."
                  className="flex-1 bg-transparent text-sm text-[hsl(var(--text-primary))] outline-none placeholder:text-[hsl(var(--text-muted))]"
                  autoFocus
                />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {filtered.map(l => (
                <button
                  key={l.code}
                  onClick={() => { setSelected(l.code); setOpen(false); setQuery(''); }}
                  className={`w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-[hsl(var(--bg-elevated))] transition-colors ${
                    selected === l.code ? 'bg-[hsl(var(--clr-primary)/0.08)]' : ''
                  }`}
                >
                  <span className="text-xl w-8">{l.flag}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[hsl(var(--text-primary))]">{l.name}</p>
                    <p className="text-xs text-[hsl(var(--text-muted))]">{l.native} · {l.region}</p>
                  </div>
                  {selected === l.code && <Check size={14} className="text-[hsl(var(--clr-primary))]" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between mt-6 gap-4">
        <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={handleConfirm} className="flex-2" disabled={!selected}>
          {selectedLang ? `Continue in ${selectedLang.name}` : 'Select a Language'}
        </Button>
      </div>
    </div>
  );
};

export default LanguagePreference;
