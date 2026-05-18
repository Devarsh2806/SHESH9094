import React, { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { 
  Newspaper, Shield, Globe,
  Search, ExternalLink, Award, BookOpen,
  FileText, Zap, CheckCircle
} from 'lucide-react';

// ─── Journalism Types (BREAKING/DEVELOPING/ANALYSIS/etc.) ────────────────────
const JOURNALISM_TYPES = [
  { id: 'breaking', label: 'BREAKING', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', emoji: '🔴', desc: 'Published < 30 minutes ago' },
  { id: 'developing', label: 'DEVELOPING', color: '#f97316', bg: 'rgba(249,115,22,0.1)', emoji: '🟠', desc: 'Story still unfolding' },
  { id: 'exclusive', label: 'EXCLUSIVE', color: '#eab308', bg: 'rgba(234,179,8,0.1)', emoji: '🟡', desc: 'First reported by this source' },
  { id: 'investigation', label: 'INVESTIGATION', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', emoji: '🔵', desc: 'In-depth investigative report' },
  { id: 'analysis', label: 'ANALYSIS', color: '#a855f7', bg: 'rgba(168,85,247,0.1)', emoji: '🟣', desc: 'Expert analysis piece' },
  { id: 'opinion', label: 'OPINION', color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', emoji: '⚪', desc: 'Editorial / Op-Ed' },
  { id: 'factcheck', label: 'FACT-CHECK', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', emoji: '🟢', desc: 'Verification of a claim' },
  { id: 'explainer', label: 'EXPLAINER', color: '#6b7280', bg: 'rgba(107,114,128,0.1)', emoji: '📋', desc: 'Background context article' },
  { id: 'report', label: 'DATA REPORT', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)', emoji: '📊', desc: 'Data-driven report' },
  { id: 'interview', label: 'INTERVIEW', color: '#ec4899', bg: 'rgba(236,72,153,0.1)', emoji: '🎤', desc: 'Q&A format' },
];

// ─── Press Freedom Index (2025 data, RSF) ─────────────────────────────────────
const PRESS_FREEDOM = [
  { rank: 1, country: 'Norway', score: 92.1, flag: '🇳🇴', trend: 'stable' },
  { rank: 2, country: 'Denmark', score: 91.7, flag: '🇩🇰', trend: 'up' },
  { rank: 3, country: 'Sweden', score: 91.2, flag: '🇸🇪', trend: 'stable' },
  { rank: 4, country: 'Finland', score: 90.3, flag: '🇫🇮', trend: 'down' },
  { rank: 5, country: 'Netherlands', score: 87.4, flag: '🇳🇱', trend: 'stable' },
  { rank: 50, country: 'Timor-Leste', score: 64.8, flag: '🇹🇱', trend: 'up' },
  { rank: 100, country: 'Lesotho', score: 48.2, flag: '🇱🇸', trend: 'stable' },
  { rank: 159, country: 'India', score: 31.4, flag: '🇮🇳', trend: 'down' },
  { rank: 165, country: 'China', score: 22.1, flag: '🇨🇳', trend: 'down' },
  { rank: 172, country: 'North Korea', score: 7.9, flag: '🇰🇵', trend: 'stable' },
];

const JournalismHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'glossary' | 'press_freedom' | 'ethics' | 'tools'>('glossary');
  const [searchTerm, setSearchTerm] = useState('');

  const tabs = [
    { id: 'glossary', label: 'Journalism Glossary', icon: BookOpen },
    { id: 'press_freedom', label: 'Press Freedom Index', icon: Shield },
    { id: 'ethics', label: 'Media Ethics', icon: Award },
    { id: 'tools', label: 'Journalist Tools', icon: Zap },
  ] as const;

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ── Header ── */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
              <Newspaper size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Journalism Intelligence Hub</h1>
              <p className="text-sm text-slate-400">Press Freedom · Media Bias · Ethics · Investigative Tools</p>
            </div>
          </div>

          {/* ── Journalism Type Badge Showcase ── */}
          <div className="glass-card p-5 border border-white/5 mb-6">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Article Classification System</p>
            <div className="flex flex-wrap gap-2">
              {JOURNALISM_TYPES.map(type => (
                <span
                  key={type.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: type.bg, color: type.color, border: `1px solid ${type.color}40` }}
                  title={type.desc}
                >
                  {type.emoji} {type.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Stats Strip ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Countries Tracked', value: '180+', icon: Globe, color: '#3b82f6' },
            { label: 'Press Freedom Index', value: 'RSF 2025', icon: Shield, color: '#22c55e' },
            { label: 'Journalism Types', value: '10 Types', icon: FileText, color: '#a855f7' },
            { label: 'Ethics Guidelines', value: 'SPJ Code', icon: Award, color: '#f59e0b' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4 border border-white/5 text-center">
              <stat.icon size={20} className="mx-auto mb-2" style={{ color: stat.color }} />
              <div className="text-lg font-black text-white">{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ── Tab Navigation ── */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        {activeTab === 'glossary' && (
          <div>
            <div className="mb-4">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search journalism terms..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500/50"
                />
              </div>
            </div>
            <div className="grid gap-3">
              {JOURNALISM_GLOSSARY
                .filter(term => 
                  !searchTerm || 
                  term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  term.definition.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((term) => (
                  <div key={term.term} className="glass-card p-5 border border-white/5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-white mb-1">{term.term}</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">{term.definition}</p>
                        {term.example && (
                          <p className="text-xs text-blue-400 mt-2 italic">
                            Example: {term.example}
                          </p>
                        )}
                      </div>
                      <span className="px-2 py-1 bg-white/5 rounded-lg text-xs text-slate-400 whitespace-nowrap">
                        {term.category}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'press_freedom' && (
          <div>
            <div className="glass-card p-6 border border-white/5 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield size={18} className="text-green-400" />
                <h2 className="font-bold text-white">Reporters Without Borders (RSF) Press Freedom Index 2025</h2>
              </div>
              <p className="text-sm text-slate-400 mb-4">Scores out of 100. Higher = More Free Press.</p>
              <div className="grid gap-3">
                {PRESS_FREEDOM.map((entry) => (
                  <div key={entry.country} className="flex items-center gap-4">
                    <span className="text-xs text-slate-500 w-12 text-right">#{entry.rank}</span>
                    <span className="text-lg">{entry.flag}</span>
                    <span className="flex-1 text-sm text-white">{entry.country}</span>
                    <div className="flex items-center gap-2 w-40">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${entry.score}%`,
                            background: entry.score > 70 ? '#22c55e' : entry.score > 40 ? '#f59e0b' : '#ef4444'
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-white w-8">{entry.score}</span>
                    </div>
                    <span className={`text-xs ${
                      entry.trend === 'up' ? 'text-green-400' : 
                      entry.trend === 'down' ? 'text-red-400' : 'text-slate-500'
                    }`}>
                      {entry.trend === 'up' ? '↑' : entry.trend === 'down' ? '↓' : '→'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ethics' && (
          <div className="grid gap-4">
            <div className="glass-card p-6 border border-white/5">
              <h2 className="font-bold text-white mb-4 flex items-center gap-2">
                <Award size={18} className="text-yellow-400" />
                SPJ Code of Ethics (Society of Professional Journalists)
              </h2>
              {SPJ_CODE.map((pillar) => (
                <div key={pillar.title} className="mb-6">
                  <h3 className="text-blue-400 font-semibold mb-2">{pillar.title}</h3>
                  <ul className="space-y-1">
                    {pillar.principles.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                        <CheckCircle size={14} className="text-green-400 mt-0.5 shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="grid md:grid-cols-2 gap-4">
            {JOURNALIST_TOOLS.map((tool) => (
              <a
                key={tool.name}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-5 border border-white/5 hover:border-blue-500/30 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl">
                    {tool.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">{tool.name}</h3>
                      <ExternalLink size={12} className="text-slate-500 group-hover:text-blue-400" />
                    </div>
                    <p className="text-xs text-slate-400">{tool.description}</p>
                    <span className="inline-block mt-2 px-2 py-0.5 bg-white/5 rounded text-xs text-slate-500">
                      {tool.category}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const JOURNALISM_GLOSSARY = [
  { term: 'Inverted Pyramid', definition: 'A story structure where the most important information comes first, followed by supporting details, and then background. Standard format for news writing.', example: 'Earthquake kills 50 → Who, where, when → Historical context', category: 'Story Structure' },
  { term: 'Lede (Lead)', definition: 'The opening sentence or paragraph of a news article that summarizes the most important aspects of the story. Must answer: Who, What, When, Where.', category: 'Writing' },
  { term: 'Dateline', definition: 'The location and date placed at the beginning of a news article, indicating where and when the story was filed.', example: 'NEW DELHI, April 23, 2026 —', category: 'Formatting' },
  { term: 'Attribution', definition: 'Citing the source of information in a news story. Protects reporters and gives readers context for evaluating claims.', example: '"...according to Health Ministry data released Tuesday"', category: 'Sourcing' },
  { term: 'On the Record', definition: 'Information given by a source that can be published and attributed to them by name.', category: 'Sourcing' },
  { term: 'Off the Record', definition: 'Information that cannot be published or attributed. Used for background context only.', category: 'Sourcing' },
  { term: 'Deep Background', definition: 'Information can be used in a story but cannot be attributed to anyone, not even described as "a source."', category: 'Sourcing' },
  { term: 'Backgrounder', definition: 'An article or briefing that provides context and history about a news topic, helping readers understand current events.', category: 'Article Types' },
  { term: 'Embargo', definition: 'An agreement to withhold information until a specific date/time. Common with scientific papers, government reports, and corporate earnings.', category: 'News Management' },
  { term: 'Scoop', definition: 'An exclusive story or piece of information that a news organization publishes before any competitor.', category: 'Competitive' },
  { term: 'Round-Up', definition: 'A story that combines multiple related news events or angles into a single article.', category: 'Article Types' },
  { term: 'Byline', definition: 'The name of the journalist who wrote the article, typically displayed beneath the headline.', category: 'Formatting' },
  { term: 'Copy', definition: 'Raw text written by a journalist before editing. "Filing copy" means submitting the story.', category: 'Newsroom' },
  { term: 'Fact-Checking', definition: 'The process of verifying claims made in a news story against primary sources. Distinct from editorial opinion.', category: 'Verification' },
  { term: 'Op-Ed', definition: '"Opposite Editorial" — an opinion piece written by an outside contributor (not the newspaper staff). Distinct from an editorial (staff opinion).', category: 'Article Types' },
  { term: 'Masthead', definition: 'The printed list of a newspaper\'s ownership, editorial staff, and publication information, traditionally at the top of the front page.', category: 'Newsroom' },
  { term: 'Wire Service', definition: 'A news agency that gathers news and distributes it to subscribing news organizations. Examples: Reuters, AP, AFP, PTI, ANI.', category: 'Distribution' },
  { term: 'Sidebar', definition: 'A shorter, secondary story placed beside a main story that provides related information, statistics, or context.', category: 'Article Types' },
  { term: 'Churnalism', definition: 'Pejorative term for journalism that largely reproduces press releases, news wire stories, or PR material with minimal original reporting.', category: 'Media Criticism' },
  { term: 'Fourth Estate', definition: 'The press considered as the fourth branch of government (alongside executive, legislative, judicial), reflecting its role as a watchdog.', category: 'Media Theory' },
];

const SPJ_CODE = [
  {
    title: '1. Seek Truth and Report It',
    principles: [
      'Take responsibility for the accuracy of your work. Verify information before releasing it.',
      'Remember that neither speed nor format excuses inaccuracy.',
      'Provide context. Take special care not to misrepresent or oversimplify in promoting, previewing or summarizing a story.',
      'Distinguish between advocacy and news reporting.',
    ]
  },
  {
    title: '2. Minimize Harm',
    principles: [
      'Balance the public\'s need for information against potential harm or discomfort.',
      'Show compassion for those who may be affected by news coverage.',
      'Avoid pandering to lurid curiosity, even if others do.',
      'Recognize that private people have a greater right to control information about themselves than public figures.',
    ]
  },
  {
    title: '3. Act Independently',
    principles: [
      'Avoid conflicts of interest, real or perceived.',
      'Refuse gifts, favors, fees, free travel and special treatment.',
      'Be wary of sources offering information for favors or money.',
      'Deny favored treatment to advertisers, donors or any other special interests.',
    ]
  },
  {
    title: '4. Be Accountable and Transparent',
    principles: [
      'Explain ethical choices and processes to audiences.',
      'Acknowledge mistakes and correct them promptly and prominently.',
      'Expose unethical conduct in journalism, including within their organizations.',
      'Abide by the same high standards you expect of others.',
    ]
  },
];

const JOURNALIST_TOOLS = [
  { name: 'Google Fact Check Tools', description: 'Search fact-checks from verified publishers globally', url: 'https://toolbox.google.com/factcheck/explorer', icon: '✅', category: 'Fact-Checking' },
  { name: 'PolitiFact', description: 'Independent fact-checking political statements and claims', url: 'https://www.politifact.com', icon: '⚖️', category: 'Fact-Checking' },
  { name: 'Snopes', description: 'Reference source for misinformation and urban legends', url: 'https://www.snopes.com', icon: '🔍', category: 'Fact-Checking' },
  { name: 'InVID/WeVerify', description: 'Video verification and manipulation detection browser extension', url: 'https://weverify.eu/tools/', icon: '🎥', category: 'Verification' },
  { name: 'TinEye', description: 'Reverse image search to find original sources of photos', url: 'https://tineye.com', icon: '👁️', category: 'Image Verification' },
  { name: 'Wayback Machine', description: 'Access archived versions of any web page', url: 'https://web.archive.org', icon: '📦', category: 'Research' },
  { name: 'GDELT Project', description: 'World\'s largest open database of human society — 250+ languages', url: 'https://www.gdeltproject.org', icon: '🌍', category: 'Data' },
  { name: 'DocumentCloud', description: 'Upload, analyze, and publish primary source documents', url: 'https://www.documentcloud.org', icon: '📄', category: 'Documents' },
  { name: 'OpenCorporates', description: 'World\'s largest open database of companies', url: 'https://opencorporates.com', icon: '🏢', category: 'Research' },
  { name: 'ProPublica Data Store', description: 'Free and commercial datasets for investigative reporting', url: 'https://www.propublica.org/datastore/', icon: '📊', category: 'Data' },
];

export default JournalismHub;
