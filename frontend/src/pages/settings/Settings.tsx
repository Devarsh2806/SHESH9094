import { useState, useEffect, useMemo } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { Settings as SettingsIcon, Bell, Palette, BrainCircuit, Shield, ShieldAlert, Sparkles, Accessibility, Globe, Search, Check, ChevronDown } from 'lucide-react';
import type { UserSettings } from '../../types';
import { api } from '../../api/client';
import toast from 'react-hot-toast';

const COUNTRIES_SHORT = [
  { code: 'IN', name: 'India', flag: '🇮🇳' }, { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' }, { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' }, { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' }, { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'CN', name: 'China', flag: '🇨🇳' }, { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' }, { code: 'AE', name: 'UAE', flag: '🇦🇪' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰' }, { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'NP', name: 'Nepal', flag: '🇳🇵' }, { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' }, { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' }, { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
];

const LANGS_SHORT = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'zh', name: 'Chinese', native: '普通话', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇧🇷' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩' },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('intelligence');
  const [loading, setLoading] = useState(true);

  const [prefs, setPrefs] = useState<UserSettings & { country_code?: string; preferred_language?: string }>({
    id: 0,
    user_id: 0,
    theme_preset: 'system',
    focus_mode: false,
    ai_summary_level: 'adaptive',
    push_notifications: true,
    daily_digest_email: true,
    country_code: 'IN',
    preferred_language: 'en'
  });

  // ── Region & Language state ──
  const [countryQuery, setCountryQuery] = useState('');
  const [langQuery, setLangQuery] = useState('');
  const [countryOpen, setCountryOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('IN');
  const [selectedLang, setSelectedLang] = useState('en');

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const [settings, profileData] = await Promise.all([
          api.user.getSettings(),
          api.user.getProfile()
        ]);
        const userProfile = profileData.user;
        setPrefs({
          ...settings,
          country_code: userProfile?.country_code || 'IN',
          preferred_language: userProfile?.preferred_language || 'en'
        });
        setSelectedCountry(userProfile?.country_code || 'IN');
        setSelectedLang(userProfile?.preferred_language || 'en');
        setLoading(false);
      } catch {
        setLoading(false);
      }
    };
    loadConfig();
  }, []);

  const handleSave = async () => {
    try {
      await api.user.updateSettings({
        ...prefs,
        country_code: selectedCountry,
        preferred_language: selectedLang
      });
      toast.success("Intelligence Parameters Updated.");
      if (prefs.theme_preset !== 'system') {
        document.documentElement.setAttribute('data-theme', prefs.theme_preset);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    } catch {
      toast.error("Failed to sync settings with Global Node.");
    }
  };

  const TABS = [
    { id: 'intelligence', label: 'AI Intelligence', icon: BrainCircuit },
    { id: 'region', label: 'Region & Language', icon: Globe },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security & Privacy', icon: Shield },
  ];

  const filteredCountries = useMemo(() => {
    if (!countryQuery) return COUNTRIES_SHORT;
    const q = countryQuery.toLowerCase();
    return COUNTRIES_SHORT.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q));
  }, [countryQuery]);

  const filteredLangs = useMemo(() => {
    if (!langQuery) return LANGS_SHORT;
    const q = langQuery.toLowerCase();
    return LANGS_SHORT.filter(l => l.name.toLowerCase().includes(q) || l.native.toLowerCase().includes(q));
  }, [langQuery]);

  const currentCountry = COUNTRIES_SHORT.find(c => c.code === selectedCountry);
  const currentLang = LANGS_SHORT.find(l => l.code === selectedLang);

  if (loading) return <AppLayout><div className="flex h-[80vh] items-center justify-center"><Sparkles className="animate-spin text-[hsl(var(--clr-primary))]" size={32} /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-[hsl(var(--text-primary))] flex items-center gap-3">
            <SettingsIcon className="text-[hsl(var(--clr-primary))]" size={36} />
            Master Configuration
          </h1>
          <p className="text-[hsl(var(--text-muted))] mt-2 text-lg">Calibrate your SHESH9094 neural experience parameters.</p>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Navigation Sidebar */}
          <div className="col-span-12 md:col-span-4 lg:col-span-3 space-y-2">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-5 py-4 rounded-xl font-bold transition-all ${activeTab === t.id
                  ? 'bg-[hsl(var(--clr-primary))] text-white shadow-lg translate-x-2'
                  : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--bg-overlay))] hover:text-[hsl(var(--text-primary))]'
                  }`}
              >
                <t.icon size={20} />
                {t.label}
              </button>
            ))}
          </div>

          {/* Settings Canvas */}
          <div className="col-span-12 md:col-span-8 lg:col-span-9">
            <div className="glass-card p-8 md:p-10 min-h-[500px]">

              {activeTab === 'region' && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h3 className="text-xl font-bold border-b border-[hsl(var(--border-subtle))] pb-4 mb-6">Your Country</h3>
                    <p className="text-sm text-[hsl(var(--text-muted))] mb-4">Trending news, regional sources, and live updates adapt to your country selection.</p>
                    <div className="relative">
                      <button onClick={() => { setCountryOpen(o => !o); setLangOpen(false); }} className="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border-2 border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] hover:border-[hsl(var(--clr-primary)/0.5)] transition-all">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{currentCountry?.flag || '🌍'}</span>
                          <div><p className="font-bold text-[hsl(var(--text-primary))]">{currentCountry?.name || 'Select Country'}</p><p className="text-xs text-[hsl(var(--text-muted))]">{currentCountry?.code}</p></div>
                        </div>
                        <ChevronDown size={18} className={`text-[hsl(var(--text-muted))] transition-transform ${countryOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {countryOpen && (
                        <div className="absolute top-full mt-2 left-0 right-0 bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] rounded-2xl shadow-2xl z-50 overflow-hidden">
                          <div className="p-3 border-b border-[hsl(var(--border-subtle))]">
                            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[hsl(var(--bg-elevated))]">
                              <Search size={16} className="text-[hsl(var(--text-muted))]" />
                              <input type="text" value={countryQuery} onChange={e => setCountryQuery(e.target.value)} placeholder="Search country..." className="flex-1 bg-transparent text-sm text-[hsl(var(--text-primary))] outline-none placeholder:text-[hsl(var(--text-muted))]" autoFocus />
                            </div>
                          </div>
                          <div className="max-h-52 overflow-y-auto">
                            {filteredCountries.map(c => (
                              <button key={c.code} onClick={() => { setSelectedCountry(c.code); setCountryOpen(false); setCountryQuery(''); }} className={`w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-[hsl(var(--bg-elevated))] transition-colors ${selectedCountry === c.code ? 'bg-[hsl(var(--clr-primary)/0.08)]' : ''}`}>
                                <span className="text-xl">{c.flag}</span>
                                <span className="flex-1 text-sm font-medium text-[hsl(var(--text-primary))]">{c.name}</span>
                                {selectedCountry === c.code && <Check size={14} className="text-[hsl(var(--clr-primary))]" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold border-b border-[hsl(var(--border-subtle))] pb-4 mb-6">App Language</h3>
                    <p className="text-sm text-[hsl(var(--text-muted))] mb-4">AI summaries, translations, and the interface adapt to this language.</p>
                    <div className="relative">
                      <button onClick={() => { setLangOpen(o => !o); setCountryOpen(false); }} className="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border-2 border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-elevated))] hover:border-[hsl(var(--clr-primary)/0.5)] transition-all">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{currentLang?.flag || '🌐'}</span>
                          <div><p className="font-bold text-[hsl(var(--text-primary))]">{currentLang?.name || 'Select Language'}</p><p className="text-xs text-[hsl(var(--text-muted))]">{currentLang?.native}</p></div>
                        </div>
                        <ChevronDown size={18} className={`text-[hsl(var(--text-muted))] transition-transform ${langOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {langOpen && (
                        <div className="absolute top-full mt-2 left-0 right-0 bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] rounded-2xl shadow-2xl z-50 overflow-hidden">
                          <div className="p-3 border-b border-[hsl(var(--border-subtle))]">
                            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[hsl(var(--bg-elevated))]">
                              <Search size={16} className="text-[hsl(var(--text-muted))]" />
                              <input type="text" value={langQuery} onChange={e => setLangQuery(e.target.value)} placeholder="Search language..." className="flex-1 bg-transparent text-sm text-[hsl(var(--text-primary))] outline-none placeholder:text-[hsl(var(--text-muted))]" autoFocus />
                            </div>
                          </div>
                          <div className="max-h-52 overflow-y-auto">
                            {filteredLangs.map(l => (
                              <button key={l.code} onClick={() => { setSelectedLang(l.code); setLangOpen(false); setLangQuery(''); }} className={`w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-[hsl(var(--bg-elevated))] transition-colors ${selectedLang === l.code ? 'bg-[hsl(var(--clr-primary)/0.08)]' : ''}`}>
                                <span className="text-xl">{l.flag}</span>
                                <div className="flex-1"><p className="text-sm font-medium text-[hsl(var(--text-primary))]">{l.name}</p><p className="text-xs text-[hsl(var(--text-muted))]">{l.native}</p></div>
                                {selectedLang === l.code && <Check size={14} className="text-[hsl(var(--clr-primary))]" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'intelligence' && (
                <div className="space-y-10 animate-fade-in">
                  <div>
                    <h3 className="text-xl font-bold border-b border-[hsl(var(--border-subtle))] pb-4 mb-6">Neural Base Level</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {['ELI5 (Beginner)', 'adaptive', 'Scholar (UPSC)'].map(lvl => (
                        <div
                          key={lvl}
                          onClick={() => setPrefs({ ...prefs, ai_summary_level: lvl })}
                          className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${prefs.ai_summary_level === lvl ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.1)]' : 'border-[hsl(var(--border-subtle))] opacity-60 hover:opacity-100'}`}
                        >
                          <h4 className="font-bold text-[hsl(var(--text-primary))] capitalize">{lvl.replace('adaptive', 'Adaptive (Default)')}</h4>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold border-b border-[hsl(var(--border-subtle))] pb-4 mb-6">Focus Mode Matrix</h3>
                    <div className="flex items-center justify-between p-5 rounded-2xl bg-[hsl(var(--bg-elevated))]">
                      <div>
                        <h4 className="font-bold">Deep Work Protocol</h4>
                        <p className="text-sm text-[hsl(var(--text-muted))]">Silences political noise and amplifies academic literature.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={prefs.focus_mode} onChange={(e) => setPrefs({ ...prefs, focus_mode: e.target.checked })} />
                        <div className="w-11 h-6 bg-[hsl(var(--bg-overlay))] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--clr-primary))]"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-10 animate-fade-in">
                  <div>
                    <h3 className="text-xl font-bold border-b border-[hsl(var(--border-subtle))] pb-4 mb-6">Global Intelligence Theme</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                      {[
                        { id: 'default', label: 'Matrix Blue', color: 'bg-blue-600' },
                        { id: 'midnight', label: 'Midnight', color: 'bg-purple-900' },
                        { id: 'gold', label: 'Gold', color: 'bg-yellow-600' },
                        { id: 'forest', label: 'Forest', color: 'bg-emerald-800' },
                        { id: 'indigo', label: 'Indigo', color: 'bg-indigo-700' },
                        { id: 'diamond', label: 'Diamond', color: 'bg-slate-100' },
                        { id: 'editorial', label: 'Editorial', color: 'bg-orange-100' },
                        { id: 'ocean', label: 'Oceanic', color: 'bg-cyan-700' },
                        { id: 'crimson', label: 'Crimson', color: 'bg-red-700' },
                        { id: 'sakura', label: 'Sakura', color: 'bg-pink-200' },
                        { id: 'cyberpunk', label: 'Cyberpunk', color: 'bg-fuchsia-600' },
                        { id: 'arctic', label: 'Arctic', color: 'bg-blue-50' },
                        { id: 'terracotta', label: 'Terracotta', color: 'bg-orange-800' },
                        { id: 'vintage', label: 'Vintage', color: 'bg-stone-300' },
                        { id: 'mars', label: 'Mars', color: 'bg-red-900' },
                        { id: 'sage', label: 'Sage', color: 'bg-green-700' },
                        { id: 'contrast', label: 'Contrast', color: 'bg-yellow-400' },
                        { id: 'amethyst', label: 'Amethyst', color: 'bg-violet-700' },
                        { id: 'sunset', label: 'Sunset', color: 'bg-orange-500' },
                        { id: 'deepsea', label: 'Deep Sea', color: 'bg-blue-900' },
                        { id: 'obsidian', label: 'Obsidian', color: 'bg-black' },
                        { id: 'emerald', label: 'Emerald', color: 'bg-emerald-500' },
                        { id: 'nordic', label: 'Nordic', color: 'bg-blue-300' },
                        { id: 'solar', label: 'Solar', color: 'bg-orange-600' },
                        { id: 'zen', label: 'Zen', color: 'bg-green-100' },
                      ].map(t => (
                        <div
                          key={t.id}
                          onClick={() => setPrefs({ ...prefs, theme_preset: t.id })}
                          className={`group relative p-3 rounded-xl border-2 cursor-pointer transition-all aspect-square flex flex-col items-center justify-center gap-2 ${prefs.theme_preset === t.id ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.1)]' : 'border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--border-default))]'}`}
                        >
                          <div className={`w-8 h-8 rounded-full shadow-inner ${t.color} border border-white/10`} />
                          <span className="text-[10px] font-bold text-center uppercase tracking-tighter opacity-70 group-hover:opacity-100">{t.label}</span>
                          {prefs.theme_preset === t.id && (
                            <div className="absolute top-1 right-1">
                              <Sparkles size={10} className="text-[hsl(var(--clr-primary))]" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold border-b border-[hsl(var(--border-subtle))] pb-4 mb-6">Accessibility</h3>
                    <div className="p-5 rounded-2xl bg-[hsl(var(--bg-elevated))] flex items-center gap-4">
                      <Accessibility className="text-[hsl(var(--clr-warning))]" size={24} />
                      <div>
                        <h4 className="font-bold">Dyslexic Typography</h4>
                        <p className="text-sm text-[hsl(var(--text-muted))]">Switches application font to OpenDyslexic (Coming soon).</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between p-5 rounded-2xl bg-[hsl(var(--bg-elevated))]">
                    <div>
                      <h4 className="font-bold">Real-time Push Alerts</h4>
                      <p className="text-sm text-[hsl(var(--text-muted))]">Browser notifications for critical breaking geopolitical events.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={prefs.push_notifications} onChange={(e) => setPrefs({ ...prefs, push_notifications: e.target.checked })} />
                      <div className="w-11 h-6 bg-[hsl(var(--bg-overlay))] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--clr-primary))]"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-5 rounded-2xl bg-[hsl(var(--bg-elevated))]">
                    <div>
                      <h4 className="font-bold">Daily Protocol Digest</h4>
                      <p className="text-sm text-[hsl(var(--text-muted))]">Receive the 6:00 AM AI generated briefing via Email.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={prefs.daily_digest_email} onChange={(e) => setPrefs({ ...prefs, daily_digest_email: e.target.checked })} />
                      <div className="w-11 h-6 bg-[hsl(var(--bg-overlay))] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--clr-primary))]"></div>
                    </label>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="p-6 rounded-2xl bg-[hsl(var(--clr-danger)/0.1)] border border-[hsl(var(--clr-danger)/0.3)]">
                    <div className="flex items-center gap-3 text-[hsl(var(--clr-danger))] mb-2">
                      <ShieldAlert size={24} />
                      <h4 className="font-bold text-lg">Danger Zone</h4>
                    </div>
                    <p className="text-sm mb-6 text-[hsl(var(--text-muted))]">Deleting your account removes all active subscriptions, flashcard mastery, and user profiles.</p>
                    <button className="px-6 py-3 bg-[hsl(var(--clr-danger))] text-white font-bold rounded-xl hover:bg-red-700 transition-colors shadow-lg">Initiate Data Purge</button>
                  </div>
                </div>
              )}

              <div className="mt-12 flex justify-end">
                <button
                  onClick={handleSave}
                  className="px-8 py-4 bg-[hsl(var(--clr-primary))] text-white font-black tracking-widest text-lg rounded-xl shadow-[0_10px_30px_rgba(59,130,246,0.4)] hover:shadow-[0_10px_40px_rgba(59,130,246,0.6)] transition-all transform hover:-translate-y-1"
                >
                  LOCK PARAMETERS
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
