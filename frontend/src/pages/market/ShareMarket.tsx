import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { api } from '../../api/client';
import AppLayout from '../../components/layout/AppLayout';
import { TrendingUp, TrendingDown, RefreshCw, Globe, BarChart2, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import type { MarketIndex, Article } from '../../types';

// Always use real system date — never hardcode year
const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_DATE = new Date().toLocaleDateString('en-IN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});

const MARKET_INDICES: Record<string, { name: string; symbol: string; price: number; change: number; percent: number; description: string }[]> = {
  IN: [
    { name: 'SENSEX', symbol: 'BSESN', price: 73500.45, change: 120.30, percent: 0.16, description: 'Bombay Stock Exchange — India\'s premier stock market index' },
    { name: 'NIFTY 50', symbol: 'NIFTY50', price: 22350.10, change: 45.20, percent: 0.20, description: 'National Stock Exchange — 50 largest Indian companies' },
    { name: 'BANK NIFTY', symbol: 'BANKNIFTY', price: 47800.50, change: -110.15, percent: -0.23, description: 'Most liquid Indian banking stocks' },
    { name: 'NIFTY IT', symbol: 'NIFTYIT', price: 35200.75, change: 215.40, percent: 0.61, description: 'Indian IT sector performance' },
  ],
  US: [
    { name: 'DOW JONES', symbol: 'DJI', price: 39150.20, change: -80.50, percent: -0.21, description: 'America\'s oldest stock market indicator — 30 blue-chip companies' },
    { name: 'S&P 500', symbol: 'SPX', price: 5200.15, change: 12.40, percent: 0.24, description: '500 largest US public companies by market cap' },
    { name: 'NASDAQ', symbol: 'IXIC', price: 16300.45, change: 55.70, percent: 0.34, description: 'Technology-heavy US stock exchange' },
    { name: 'RUSSELL 2000', symbol: 'RUT', price: 2050.10, change: -5.20, percent: -0.25, description: 'US small-cap stock performance indicator' },
  ],
  GB: [
    { name: 'FTSE 100', symbol: 'FTSE', price: 7950.40, change: 15.20, percent: 0.19, description: '100 largest companies on the London Stock Exchange' },
    { name: 'FTSE 250', symbol: 'FTSE250', price: 19800.15, change: -30.45, percent: -0.15, description: 'UK mid-cap companies index' },
  ],
  JP: [
    { name: 'NIKKEI 225', symbol: 'N225', price: 39500.50, change: 420.30, percent: 1.08, description: 'Japan\'s leading stock index — 225 prime companies' },
    { name: 'TOPIX', symbol: 'TOPIX', price: 2700.15, change: 15.40, percent: 0.57, description: 'All First Section stocks on Tokyo Stock Exchange' },
  ],
  DE: [
    { name: 'DAX 40', symbol: 'GDAXI', price: 18350.20, change: -45.70, percent: -0.25, description: 'Germany\'s 40 largest blue-chip companies' },
  ],
  CN: [
    { name: 'SSE COMPOSITE', symbol: 'SSEC', price: 3050.45, change: 12.30, percent: 0.40, description: 'Shanghai Stock Exchange Composite Index' },
    { name: 'HANG SENG', symbol: 'HSI', price: 16800.20, change: -95.50, percent: -0.57, description: 'Hong Kong\'s 50 largest companies' },
  ],
};

const SECTORS = ['All', 'Banking', 'IT', 'Pharma', 'Auto', 'Energy', 'Metals', 'FMCG', 'Infra', 'Telecom'];




export default function ShareMarket() {
  const { user } = useSelector((s: RootState) => s.auth);
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [marketNews, setMarketNews] = useState<Article[]>([]);
  const [loadingIndices, setLoadingIndices] = useState(true);
  const [activeCountry, setActiveCountry] = useState(user?.country_code || 'IN');
  const [activeSector, setActiveSector] = useState('All');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const countryIndices = MARKET_INDICES[activeCountry] || MARKET_INDICES['US'];

  const [marketError, setMarketError] = useState<string | null>(null);

  const loadMarketData = useCallback(async () => {
    try {
      setLoadingIndices(true);
      setMarketError(null);
      const [indicesData, newsData] = await Promise.all([
        api.market.getIndices(),
        api.market.getNews(user?.country_code || 'IN')
      ]);
      setIndices(indicesData);
      setMarketNews(newsData);
      setLastRefresh(new Date());
    } catch (_e) {
      setMarketError('Unable to load market data. Please check your connection.');
    } finally {
      setLoadingIndices(false);
    }
  }, [user?.country_code]);

  useEffect(() => { loadMarketData(); }, [loadMarketData]);


  const availableCountries = Object.keys(MARKET_INDICES);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold mb-3">
              <BarChart2 size={12} /> Live Market Intelligence
            </div>
            <h1 className="text-3xl font-bold text-[hsl(var(--text-primary))]">Share Market {CURRENT_YEAR}</h1>
            <p className="text-sm text-[hsl(var(--text-secondary))] mt-1">
              {CURRENT_DATE} · Updated {lastRefresh.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
          </div>
          <button onClick={loadMarketData} className="btn-ghost flex items-center gap-2 text-sm">
            <RefreshCw size={14} className={loadingIndices ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {/* Country Selector */}
        <div className="flex flex-wrap gap-2 mb-6">
          {availableCountries.map(cc => (
            <button
              key={cc}
              onClick={() => setActiveCountry(cc)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${activeCountry === cc ? 'bg-[hsl(var(--clr-primary))] text-white border-transparent' : 'border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:border-[hsl(var(--clr-primary)/0.5)]'}`}
            >
              {cc}
            </button>
          ))}
          <button className="px-4 py-2 rounded-xl text-xs font-bold border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:border-[hsl(var(--clr-primary)/0.5)] flex items-center gap-1">
            <Globe size={12} /> More
          </button>
        </div>

        {/* Market Indices Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {(indices.length > 0 ? indices : countryIndices).map((idx) => {
            const percent = idx.percent ?? 0;
            const price = idx.price ?? 0;
            const isUp = percent >= 0;
            const isFlat = Math.abs(percent) < 0.1;
            return (
              <div key={idx.symbol || idx.name} className="glass-card p-4 hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors cursor-pointer group">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-bold text-[hsl(var(--text-muted))] uppercase tracking-wider">{idx.symbol}</p>
                    <p className="text-base font-black text-[hsl(var(--text-primary))]">{idx.name}</p>
                  </div>
                  <div className={`p-1.5 rounded-lg ${isFlat ? 'bg-yellow-500/10 text-yellow-400' : isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                    {isFlat ? <Minus size={14} /> : isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  </div>
                </div>
                <p className="text-2xl font-black text-[hsl(var(--text-primary))] mb-1">
                  {price.toLocaleString('en-IN')}
                </p>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${isFlat ? 'text-yellow-400' : isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isUp ? '+' : ''}{idx.change} ({isUp ? '+' : ''}{percent}%)
                  </span>
                </div>
                <p className="text-[10px] text-[hsl(var(--text-muted))] mt-1 line-clamp-1">{idx.description || 'Market Performance'}</p>
              </div>
            );
          })}
        </div>

        {/* Market Mood Indicator */}
        <div className="glass-card p-5 mb-8 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-2">Market Sentiment Today</p>
            {marketError ? (
              <p className="text-xs text-red-400">{marketError}</p>
            ) : (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <TrendingUp size={20} className="text-emerald-400" />
                  <div>
                    <p className="text-lg font-black text-emerald-400">Market Data</p>
                    <p className="text-[10px] text-[hsl(var(--text-muted))]">See indices above</p>
                  </div>
                </div>
                <div className="h-12 w-px bg-[hsl(var(--border-subtle))]" />
                <div className="flex items-center gap-2">
                  <TrendingDown size={20} className="text-[hsl(var(--text-muted))]" />
                  <div>
                    <p className="text-sm font-bold text-[hsl(var(--text-secondary))]">Live from API</p>
                    <p className="text-[10px] text-[hsl(var(--text-muted))]">Real-time indices</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-2">Sector Performance</p>
            <div className="flex flex-wrap gap-1.5">
              {SECTORS.map(s => (
                <button
                  key={s}
                  onClick={() => setActiveSector(s)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${activeSector === s ? 'bg-[hsl(var(--clr-primary))] text-white' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--bg-overlay))]'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Market News */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
              <BarChart2 size={18} className="text-[hsl(var(--clr-primary))]" />
              Live Market News
            </h2>
            <span className="badge badge-primary text-[9px]">{marketNews.length} articles</span>
          </div>
          {loadingIndices && marketNews.length === 0 ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="glass-card p-5 animate-pulse">
                  <div className="h-5 bg-[hsl(var(--bg-elevated))] rounded w-3/4 mb-3" />
                  <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-full mb-2" />
                  <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {marketNews.map((article, idx: number) => (
                <div
                  key={idx}
                  className="glass-card p-5 hover:border-[hsl(var(--clr-primary)/0.3)] cursor-pointer transition-all group"
                  onClick={() => window.open(article.source_url || '#', '_blank', 'noopener')}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="badge badge-muted text-[9px]">{article.source || 'Market News'}</span>
                        <span className="badge badge-primary text-[9px]">{article.category || 'Markets'}</span>
                        <span className="text-[10px] text-[hsl(var(--text-muted))]">
                          Real-time
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))] group-hover:text-[hsl(var(--clr-primary))] transition-colors line-clamp-2 mb-2">{article.title}</h3>
                      <p className="text-xs text-[hsl(var(--text-secondary))] line-clamp-2">{article.summary}</p>
                    </div>
                    <div className="shrink-0">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        (article.credibility ?? 0) >= 85 ? 'bg-emerald-500/10' :
                        (article.credibility ?? 0) >= 70 ? 'bg-yellow-500/10' : 'bg-red-500/10'
                      }`}>
                        <span className={`text-sm font-black ${
                          (article.credibility ?? 0) >= 85 ? 'text-emerald-400' :
                          (article.credibility ?? 0) >= 70 ? 'text-yellow-400' : 'text-red-400'
                        }`}>{article.credibility ?? '–'}</span>
                      </div>
                      <p className="text-[9px] text-center text-[hsl(var(--text-muted))] mt-1">Trust Score</p>
                    </div>
                  </div>
                </div>
              ))}
              {marketNews.length === 0 && (
                <div className="glass-card p-8 text-center">
                  <BarChart2 size={32} className="mx-auto text-[hsl(var(--text-muted))] mb-3" />
                  <p className="text-sm text-[hsl(var(--text-muted))]">Fetching live market intelligence...</p>
                  <button onClick={loadMarketData} className="mt-4 btn-primary text-xs py-2 px-4">Load Market News</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
