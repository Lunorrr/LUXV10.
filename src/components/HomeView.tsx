import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Clapperboard,
  Command,
  Disc3,
  Gamepad2,
  Globe,
  MessageSquare,
  Monitor,
  Play,
  Search,
  X,
} from 'lucide-react';
import type { CatalogGame } from '../utils/gamesCatalog';
import { useMusicPlayer } from '../utils/musicContext';
import type { AppItem, PortalTab, QuickTile } from '../utils/portalLogic';
import type { VisualizerMode } from '../utils/themes';
import { AudioVisualizer } from './AudioVisualizer';
import { LuxCatLogo } from './LuxCatLogo';

interface HomeViewProps {
  tiles: QuickTile[];
  gamesCount: number;
  games?: CatalogGame[];
  apps?: AppItem[];
  visualizerMode?: VisualizerMode;
  visualizerSensitivity?: number;
  onSubmitSearch: (rawInput: string) => void;
  onLaunchTile: (tile: QuickTile) => void;
  onRemoveTile?: (tileId: string) => void;
  onOpenNewTileModal: () => void;
  onPlayGame?: (game: CatalogGame) => void;
  onOpenApp?: (app: AppItem) => void;
  onOpenGames: () => void;
  onNavigateTab: (tab: PortalTab) => void;
  onOpenCommandPalette: () => void;
}

const HERO_WORDMARK = 'Lux Unblocker';

export function HomeView({
  gamesCount,
  games = [],
  apps = [],
  visualizerMode = 'spectrum',
  visualizerSensitivity = 1.2,
  onSubmitSearch,
  onPlayGame,
  onOpenApp,
  onOpenGames,
  onNavigateTab,
  onOpenCommandPalette,
}: HomeViewProps) {
  const { currentTrack, activeRelease, isPlaying } = useMusicPlayer();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [dropdownDismissed, setDropdownDismissed] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const inputRef = useRef<HTMLInputElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (
        ev.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        ev.preventDefault();
        inputRef.current?.focus();
      } else if (ev.key === 'Escape' && focused) {
        setDropdownDismissed(true);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focused]);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(ev.target as Node)) {
        setDropdownDismissed(true);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      return { matchedGames: [] as CatalogGame[], matchedApps: [] as AppItem[] };
    }
    const matchedGames: CatalogGame[] = [];
    for (let i = 0; i < games.length; i++) {
      const g = games[i];
      if (g.title.toLowerCase().includes(q)) {
        matchedGames.push(g);
        if (matchedGames.length >= 5) break;
      }
    }
    const matchedApps = apps
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 2);

    return { matchedGames, matchedApps };
  }, [query, games, apps]);

  const showDropdown =
    focused &&
    !dropdownDismissed &&
    query.trim().length >= 2 &&
    (suggestions.matchedGames.length > 0 || suggestions.matchedApps.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'lux://admin') {
      setQuery('');
    }
    setDropdownDismissed(true);
    onSubmitSearch(trimmed);
  };

  const timeString = now
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase();
  const dateString = now.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const quickActions: Array<{
    id: string;
    label: string;
    icon: typeof Gamepad2;
    action: () => void;
  }> = [
    { id: 'games', label: 'Games', icon: Gamepad2, action: () => onNavigateTab('games') },
    { id: 'music', label: 'Music', icon: Disc3, action: () => onNavigateTab('music') },
    { id: 'movies', label: 'Movies', icon: Clapperboard, action: () => onNavigateTab('movies') },
    { id: 'ai', label: 'Lux AI', icon: Bot, action: () => onNavigateTab('ai') },
    { id: 'chat', label: 'Chat', icon: MessageSquare, action: () => onNavigateTab('chat') },
    { id: 'winvm', label: 'VMs', icon: Monitor, action: () => onNavigateTab('winvm') },
  ];

  return (
    <section
      aria-label="Lux Unblocker Home"
      className="relative flex-1 lux-enter flex flex-col items-center justify-center px-5 py-10 md:py-16"
    >
      <div className="relative z-10 w-full max-w-[720px] flex flex-col items-center -mt-4">
        {/* Hand-Drawn 8-Bit Purple & Black Cat + LUX UNBLOCKER Emblem */}
        <LuxCatLogo variant="hero" className="mb-4" />

        {/* Crisp Brush Script Calligraphy Wordmark with Smooth Left-to-Right Write-On & Underline Flourish */}
        <div className="relative w-full max-w-[660px] flex flex-col items-center justify-center mb-4 px-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-2 rounded-full opacity-55 dark:opacity-75 blur-[46px]"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 54%, color-mix(in srgb, var(--lux-accent) 62%, rgba(168, 85, 247, 0.55)), rgba(124, 58, 237, 0.28) 48%, transparent 74%)',
            }}
          />

          <h1
            className="lux-wordmark-write font-cursive relative select-none text-center text-[clamp(3rem,8vw,5.4rem)] leading-[1.08] font-normal tracking-[0.012em] text-transparent bg-clip-text bg-gradient-to-r from-[#1f1647] via-[#4c1d95] to-[var(--lux-accent)] dark:from-white dark:via-[#fcf7ff] dark:to-[#e9d5ff] px-2"
          >
            {HERO_WORDMARK}
          </h1>

          <svg
            aria-hidden="true"
            viewBox="0 0 420 26"
            className="w-[240px] sm:w-[320px] h-auto overflow-visible -mt-1.5 pointer-events-none select-none"
          >
            <defs>
              <linearGradient id="luxFlourishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(124,58,237,0.22)" />
                <stop offset="45%" stopColor="var(--lux-accent)" />
                <stop offset="85%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>
            <path
              d="M 12 16 C 120 4, 290 6, 408 14"
              pathLength={1000}
              fill="none"
              stroke="url(#luxFlourishGrad)"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="lux-ink-stroke lux-wordmark-flourish"
              style={
                {
                  '--draw-delay': '680ms',
                  '--draw-dur': '720ms',
                } as React.CSSProperties
              }
            />
          </svg>
        </div>

        {/* Sleek Frosted Command Bar */}
        <div ref={searchBoxRef} className="relative w-full max-w-[540px] mb-4">
          <form
            onSubmit={handleSubmit}
            className="lux-search-glow w-full h-11 rounded-2xl pl-4 pr-1.5 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[var(--lux-muted)] shrink-0" />

            <label htmlFor="hero-search-input" className="sr-only">
              Search {gamesCount.toLocaleString()}+ games, apps, or any website URL
            </label>

            <input
              ref={inputRef}
              id="hero-search-input"
              type="text"
              autoComplete="off"
              value={query}
              onFocus={() => {
                setFocused(true);
                setDropdownDismissed(false);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownDismissed(false);
              }}
              placeholder="Search anything..."
              className="relative z-10 w-full bg-transparent text-[13.5px] text-[var(--lux-text)] placeholder:text-[var(--lux-muted)] focus:outline-none py-0.5"
            />

            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--lux-muted)] hover:text-[var(--lux-text)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Command Palette (Ctrl/Cmd + K)"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono-tabular text-[var(--lux-muted)] hover:text-[var(--lux-text)] border border-[var(--lux-border)] rounded-lg select-none cursor-pointer transition-colors whitespace-nowrap shrink-0 bg-black/[0.03] dark:bg-white/[0.03]"
            >
              <Command className="w-2.5 h-2.5" />
              <span>K</span>
            </button>

            <button
              type="submit"
              aria-label="Submit search or URL"
              className="w-8 h-8 rounded-xl bg-[var(--lux-accent-soft)] hover:bg-[var(--lux-accent)] hover:text-[var(--lux-accent-fg)] border border-[var(--lux-border)] hover:border-[var(--lux-border-strong)] text-[var(--lux-text)] flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[var(--lux-accent)]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {showDropdown && (
            <div
              role="listbox"
              aria-label="Instant launch suggestions"
              className="lux-command-dropdown absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl p-2 flex flex-col gap-0.5 max-h-[320px] overflow-y-auto"
            >
              {suggestions.matchedGames.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setDropdownDismissed(true);
                    setQuery('');
                    if (onPlayGame) onPlayGame(g);
                    else onOpenGames();
                  }}
                  className="w-full rounded-xl px-3 py-2 flex items-center justify-between gap-3 text-left hover:bg-[var(--lux-accent-soft)] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Gamepad2 className="w-4 h-4 lux-accent-text shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-[var(--lux-text)] truncate">
                        {g.title}
                      </span>
                      <span className="block text-[11px] text-[var(--lux-muted)] truncate">
                        {g.category}
                        {g.author ? ` · ${g.author}` : ''}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--lux-muted)] group-hover:text-[var(--lux-text)] shrink-0">
                    <Play className="w-3 h-3 fill-current" />
                    <span>Play</span>
                  </span>
                </button>
              ))}

              {suggestions.matchedApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setDropdownDismissed(true);
                    setQuery('');
                    if (onOpenApp) onOpenApp(app);
                    else onSubmitSearch(app.url);
                  }}
                  className="w-full rounded-xl px-3 py-2 flex items-center justify-between gap-3 text-left hover:bg-[var(--lux-accent-soft)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Globe className="w-4 h-4 text-[var(--lux-muted)] shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-[var(--lux-text)] truncate">
                        {app.title}
                      </span>
                      <span className="block text-[11px] text-[var(--lux-muted)] truncate">
                        {app.subtitle}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[10.5px] text-[var(--lux-muted)] shrink-0">
                    App
                  </span>
                </button>
              ))}

              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setDropdownDismissed(true);
                  onSubmitSearch(query.trim());
                }}
                className="w-full rounded-xl px-3 py-2 mt-0.5 border-t border-[var(--lux-border)] flex items-center justify-between gap-3 text-left hover:bg-[var(--lux-accent-soft)] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Search className="w-3.5 h-3.5 text-[var(--lux-muted)] shrink-0" />
                  <span className="text-xs text-[var(--lux-muted)] truncate">
                    Search web or open <strong className="text-[var(--lux-text)]">&ldquo;{query.trim()}&rdquo;</strong>
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--lux-muted)] shrink-0" />
              </button>
            </div>
          )}
        </div>

        {/* Single Sleek Row of Dual-Mode Frosted Glass Quick Actions */}
        <nav
          aria-label="Quick Launch Dock"
          className="flex flex-wrap items-center justify-center gap-2.5"
        >
          {quickActions.map(({ id, label, icon: Icon, action }) => (
            <button
              key={id}
              type="button"
              onClick={action}
              className="lux-btn-ghost group inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Icon className="w-3.5 h-3.5 text-[var(--lux-muted)] group-hover:text-[var(--lux-accent)] transition-colors" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Subtle Live Equalizer Strip When Audio Is Playing */}
        {currentTrack && (
          <button
            type="button"
            onClick={() => onNavigateTab('music')}
            className="mt-5 w-full max-w-[440px] lux-surface-interactive rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4 cursor-pointer text-left"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-mono-tabular uppercase tracking-wider lux-accent-text">
                {isPlaying ? 'Now Playing' : 'Paused Deck'}
              </p>
              <p className="text-xs font-semibold text-[var(--lux-text)] truncate">
                {currentTrack.title}
                {activeRelease?.artist ? ` · ${activeRelease.artist}` : ''}
              </p>
            </div>
            <div className="w-24 shrink-0">
              <AudioVisualizer
                mode={visualizerMode}
                sensitivity={visualizerSensitivity}
                height={26}
              />
            </div>
          </button>
        )}
      </div>

      {/* Subtle Unboxed Time & Catalog Counter */}
      <div
        aria-label="Current Local Time"
        className="absolute bottom-4 right-5 hidden sm:flex items-center gap-2 text-[11px] text-[var(--lux-muted)] tabular-nums select-none"
      >
        <span>{timeString}</span>
        <span aria-hidden="true">·</span>
        <span>{dateString}</span>
        <span aria-hidden="true">·</span>
        <span>{gamesCount.toLocaleString()}+ games</span>
      </div>
    </section>
  );
}
