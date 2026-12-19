import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, CheckCircle2, ChevronLeft, ChevronsUp, Clapperboard, Coffee, Download, Expand, Eye, Film, Flag, Gamepad2, Heart, HelpCircle, Home, Lock, Mail,
  Menu, Moon, Pause, Play, RotateCcw, Shield, Skull, SkipForward, Sparkles, Star, Swords, Timer, Upload, UserRoundPen, Volume2, VolumeX, X, Zap,
} from 'lucide-react';
import { GameEngine, type GameSnapshot } from './game/engine';
import { CHAPTERS, LEVELS, MODE_LABEL, isHeart, persian, stripHeart } from './game/levels';
import { SCENES } from './game/story';

type Modal = 'help' | 'character' | 'about' | 'story' | null;
type Profile = { name: string; before?: string; after?: string };
type Progress = { completed: number[]; best: number; stars?: Record<string, number>; scores?: Record<string, number>; grades?: Record<string, string> };

const FACE_BEFORE = '/images/head-smile.png';
const FACE_AFTER = '/images/head-buzz.png';
const GRADE_ORDER = ['D', 'C', 'B', 'A', 'S'];

function readStored<T,>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
function store(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The game also works with browser storage disabled. */ }
}

function PixelHelmet({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 48 44" fill="none" aria-hidden="true">
    <path d="M14 5h20v5h6v6h4v17h-5v5H9v-5H4V16h5v-6h5V5Z" fill="currentColor" /><path d="M19 10h10v13H19zM12 25h25v5H12z" fill="#fff6e6" /><path d="M14 33h20v5H14z" fill="#27382f" opacity=".25" />
  </svg>;
}
function PixelHeart({ empty = false }: { empty?: boolean }) {
  return <svg viewBox="0 0 24 22" aria-hidden="true" className={`pixel-heart ${empty ? 'empty' : ''}`}>
    <path d="M3 1h6v3h6V1h6v3h3v9h-3v3h-3v3h-3v3H9v-3H6v-3H3v-3H0V4h3V1Z" fill="currentColor" />{!empty && <path d="M4 5h5v3H7v3H4V5Z" fill="#ffd2a9" />}
  </svg>;
}
function Key({ children, wide = false }: { children: ReactNode; wide?: boolean }) { return <kbd className={wide ? 'key key-wide' : 'key'}>{children}</kbd>; }

const INITIAL: GameSnapshot = {
  phase: 'menu', level: 0, lives: 3, score: 0, collected: 0, total: 4, sugar: 0, sugarTotal: 0, elapsed: 0, message: '', progress: 0, deaths: 0, detect: 0, boss: -1, gap: -1, double: false, dash: false,
  stars: 0, hits: 0, super: 0, parries: 0, banner: '', cut: null, grade: '', bossName: '',
};
const BANNERS: Record<string, string> = { ready: 'آماده؟ بزن!', ko: 'ناک‌اوت!', p2: 'فاز ۲', p3: 'فاز ۳' };

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameEngine | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const uploadBefore = useRef<HTMLInputElement>(null);
  const uploadAfter = useRef<HTMLInputElement>(null);
  const [game, setGame] = useState<GameSnapshot>(INITIAL);
  const [sound, setSound] = useState(() => readStored('sarbaz-sound', true));
  const [film, setFilm] = useState(() => readStored('sarbaz-film', true));
  const [profile, setProfile] = useState<Profile>(() => readStored('sarbaz-profile-v3', { name: 'رفیق' }));
  const [draft, setDraft] = useState<Profile>(profile);
  const [progress, setProgress] = useState<Progress>(() => readStored('sarbaz-progress-v4', { completed: [], best: 0 }));
  const [seen, setSeen] = useState<string[]>(() => readStored('sarbaz-seen-v4', []));
  const [modal, setModal] = useState<Modal>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState('');
  const [uploadError, setUploadError] = useState('');
  const level = LEVELS[game.level];
  const chapter = CHAPTERS[level.chapter - 1];
  const totalStars = Object.values(progress.stars ?? {}).reduce((a, b) => a + b, 0);

  const completed = useCallback((levelIndex: number, score: number, stars: number, grade: string) => {
    setProgress((previous) => {
      const key = String(levelIndex);
      const oldGrade = previous.grades?.[key];
      const next: Progress = {
        completed: [...new Set([...previous.completed, levelIndex])], best: Math.max(previous.best, score),
        stars: { ...previous.stars, [key]: Math.max(previous.stars?.[key] ?? 0, stars) },
        scores: { ...previous.scores, [key]: Math.max(previous.scores?.[key] ?? 0, score) },
        grades: { ...previous.grades, [key]: !oldGrade || GRADE_ORDER.indexOf(grade) > GRADE_ORDER.indexOf(oldGrade) ? grade : oldGrade },
      };
      store('sarbaz-progress-v4', next);
      return next;
    });
  }, []);

  const cutEnded = useCallback((id: string, replay: boolean) => {
    setSeen((previous) => { const next = [...new Set([...previous, id])]; store('sarbaz-seen-v4', next); gameRef.current?.setSeen(next); return next; });
    const g = gameRef.current; if (!g) return;
    if (replay) { g.menu(); return; }
    if (id === 'prologue') g.start(0);
    else if (id === 'party') g.start(5);
    else if (id === 'chapter') g.start(6);
    else g.menu();
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new GameEngine(canvasRef.current, setGame, completed, cutEnded);
    gameRef.current = engine; engine.setSeen(readStored<string[]>('sarbaz-seen-v4', [])); engine.setFilm(readStored('sarbaz-film', true));
    return () => { engine.destroy(); gameRef.current = null; };
  }, [completed, cutEnded]);
  useEffect(() => { gameRef.current?.setSound(sound); store('sarbaz-sound', sound); }, [sound]);
  useEffect(() => { gameRef.current?.setFilm(film); store('sarbaz-film', film); }, [film]);
  useEffect(() => { gameRef.current?.setFaces(profile.before || FACE_BEFORE, profile.after || FACE_AFTER, profile.name); store('sarbaz-profile-v3', profile); }, [profile]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3500); return () => clearTimeout(timer); }, [toast]);

  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    const timer = setTimeout(() => dialog?.querySelector<HTMLButtonElement>('button')?.focus(), 30);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.stopImmediatePropagation(); setModal(null); }
      if (event.key !== 'Tab' || !dialog) return;
      const elements = [...dialog.querySelectorAll<HTMLElement>('button, input:not([hidden]), a[href]')].filter((element) => !element.hasAttribute('disabled'));
      const first = elements[0]; const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey, true);
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { clearTimeout(timer); document.removeEventListener('keydown', handleKey, true); document.body.style.overflow = overflow; previous?.focus(); };
  }, [modal]);

  function openModal(type: Modal) {
    gameRef.current?.pause(); setMobileMenu(false);
    if (type === 'character') { setDraft(profile); setUploadError(''); }
    setModal(type);
  }
  function scrollToGame() { setTimeout(() => frameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); }
  function start(index = game.level) { gameRef.current?.start(index); scrollToGame(); }
  function begin() {
    if (game.level === 0 && !seen.includes('prologue')) { gameRef.current?.startCutscene('prologue'); scrollToGame(); } else start();
  }
  function selectLevel(index: number) {
    if (game.phase === 'menu') gameRef.current?.select(index); else gameRef.current?.start(index);
    frameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (game.phase === 'menu') setToast(`مأموریت «${LEVELS[index].title}» آماده‌ست. بزن بریم!`);
  }
  function nextAction() {
    const i = game.level;
    if (i === 4) gameRef.current?.startCutscene('party');
    else if (i === 5) gameRef.current?.startCutscene('chapter');
    else if (i === LEVELS.length - 1) gameRef.current?.startCutscene('ending');
    else start(i + 1);
  }
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await frameRef.current?.requestFullscreen(); }
    catch { setToast('مرورگرت تمام‌صفحه را پشتیبانی نمی‌کند؛ با همین صفحه بزن بریم!'); }
  }

  function uploadPhoto(which: 'before' | 'after', file?: File) {
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) { setUploadError('لطفاً یک فایل عکس انتخاب کن.'); return; }
    if (file.size > 8 * 1024 * 1024) { setUploadError('عکس باید کمتر از ۸ مگابایت باشد.'); return; }
    const url = URL.createObjectURL(file); const image = new Image();
    image.onload = () => {
      const W = 240, H = 320, PAD = 16; const canvas = document.createElement('canvas'); canvas.width = W + PAD * 2; canvas.height = H + PAD * 2;
      const ctx = canvas.getContext('2d')!; ctx.imageSmoothingQuality = 'high';
      ctx.save(); ctx.beginPath(); ctx.ellipse(canvas.width / 2, canvas.height / 2, W / 2, H / 2, 0, 0, Math.PI * 2); ctx.clip();
      if ('filter' in ctx) ctx.filter = 'sepia(.35) contrast(1.08) saturate(.8)';
      const crop = Math.min(image.width, image.height * 0.75);
      ctx.drawImage(image, (image.width - crop) / 2, Math.max(0, (image.height - crop / 0.75) * 0.25), crop, crop / 0.75, PAD, PAD, W, H);
      ctx.restore(); ctx.filter = 'none'; ctx.beginPath(); ctx.ellipse(canvas.width / 2, canvas.height / 2, W / 2, H / 2, 0, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = '#2d2a24'; ctx.stroke();
      setDraft((previous) => ({ ...previous, [which]: canvas.toDataURL('image/png') })); URL.revokeObjectURL(url);
    };
    image.onerror = () => { setUploadError('این عکس باز نشد. یک عکس JPG یا PNG امتحان کن.'); URL.revokeObjectURL(url); };
    image.src = url;
  }

  const touchButton = (key: string) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); gameRef.current?.setKey(key, true); },
    onPointerUp: () => gameRef.current?.setKey(key, false),
    onPointerCancel: () => gameRef.current?.setKey(key, false),
    onLostPointerCapture: () => gameRef.current?.setKey(key, false),
  });
  const canThrow = level.mode === 'boss' || level.mode === 'gun' || level.mode === 'run';
  const touchControls = (extra = '') => (
    <div className={`touch-controls ${game.phase === 'playing' ? 'touch-active' : ''} ${extra}`} dir="ltr">
      <div><button aria-label="حرکت به چپ" {...touchButton('arrowleft')}><ArrowLeft /></button><button aria-label="حرکت به راست" {...touchButton('arrowright')}><ArrowRight /></button></div>
      <div>
        <button className="touch-crouch" aria-label="خم شدن و مخفی شدن" {...touchButton('s')}><ArrowDown /></button>
        {canThrow && <button className="touch-throw" aria-label="پرتاب" {...touchButton('f')}><Swords /></button>}
        {(game.dash || level.grants.includes('dash')) && <button className="touch-dash" aria-label="دَش" {...touchButton('k')}><Zap /></button>}
        <button aria-label={level.mode === 'boss' ? 'ضربهٔ ویژه' : 'تعامل'} {...touchButton('e')}>{level.mode === 'boss' ? 'EX' : 'E'}</button>
        <button className="touch-jump" aria-label="پرش" {...touchButton(' ')}><ArrowUp /></button>
      </div>
    </div>
  );

  const lastLevel = game.level === LEVELS.length - 1;
  const interlude = game.level === 4 ? 'مهمانی خداحافظی' : game.level === 5 ? 'سینمای اعزام' : lastLevel ? 'پایان داستان' : 'بریم مرحلهٔ بعد';
  const cut = game.cut;
  const heartMessage = isHeart(game.message);
  const storyList = Object.values(SCENES);
  const storyUnlocked = (id: string) => seen.includes(id) || (id === 'party' && progress.completed.includes(4)) || (id === 'chapter' && progress.completed.includes(5)) || (id === 'ending' && progress.completed.includes(LEVELS.length - 1));
  const firstTime = game.level === 0 && !seen.includes('prologue');

  return (
    <div className="app" dir="rtl">
      <header className="site-header">
        <div className="header-inner">
          <a href="#" className="brand" aria-label="سرباز صفر، صفحه اصلی" onClick={(event) => { event.preventDefault(); gameRef.current?.menu(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="brand-mark"><PixelHelmet /></span>
            <span>سرباز<span className="brand-zero"> صفر</span><small>یک کارتون رفاقتی</small></span>
          </a>
          <nav className={`main-nav ${mobileMenu ? 'is-open' : ''}`} aria-label="منوی اصلی">
            <a className="active" href="#game" onClick={() => setMobileMenu(false)}>بزن بریم بازی<span /></a>
            <a href="#levels" onClick={() => setMobileMenu(false)}>مراحل بازی</a>
            <button onClick={() => openModal('story')}>سینمای داستان</button>
            <button onClick={() => openModal('help')}>راهنمای سرباز</button>
            <button onClick={() => openModal('about')}>داستان چیه؟</button>
          </nav>
          <div className="header-actions">
            <button className="character-button" aria-label="سرباز خودت رو بساز" onClick={() => openModal('character')}><UserRoundPen size={17} /><span>سرباز خودت رو بساز</span></button>
            <button className={`film-button ${film ? 'on' : ''}`} aria-label={film ? 'خاموش کردن جلوهٔ فیلم قدیمی' : 'روشن کردن جلوهٔ فیلم قدیمی'} aria-pressed={film} title="جلوهٔ فیلم قدیمی" onClick={() => setFilm(!film)}><Film size={19} /></button>
            <button className="sound-button" aria-label={sound ? 'قطع صدای بازی' : 'روشن کردن صدای بازی'} title={sound ? 'صدا روشن است' : 'صدا خاموش است'} onClick={() => setSound(!sound)}>{sound ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
            <button className="mobile-menu-button" aria-label="باز کردن منو" aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
      </header>

      <main>
        <section className="play-section page-width" id="game" aria-labelledby="page-title">
          <div className="intro">
            <span className="intro-plus plus-one" aria-hidden="true">+</span><span className="intro-plus plus-two" aria-hidden="true">+</span>
            <h1 id="page-title"><span>سرباز صفر؛</span> از آزادی تا مرخصی!</h1>
            <p>یک کارتون بازی‌شدنی به سبک انیمیشن‌های دههٔ سی: دو فصل، چهارده مرحله، سه باس‌فایت و رفیق‌هایی که مسخره می‌کنن... ولی ته دلشون نگرانن.</p>
          </div>

          <div className="game-console" ref={frameRef}>
            <div className="console-toolbar">
              <div className="console-caption"><span className="live-light" /><span>{chapter.face}</span><span className="toolbar-slash">/</span><span className="toolbar-level">{level.title}</span></div>
              <div className="console-tools">
                <span className="edition-label">FRIENDS EDITION</span><span className="toolbar-divider" />
                <button title={game.phase === 'playing' ? 'توقف بازی' : 'ادامه بازی'} aria-label={game.phase === 'playing' ? 'توقف بازی' : 'ادامه بازی'} onClick={() => game.phase === 'playing' ? gameRef.current?.pause() : game.phase === 'paused' ? gameRef.current?.resume() : game.phase === 'menu' ? begin() : undefined}>{game.phase === 'playing' ? <Pause size={16} /> : <Play size={16} />}</button>
                <button title="شروع دوباره مرحله" aria-label="شروع دوباره مرحله" onClick={() => start()}><RotateCcw size={16} /></button>
                <button title="تمام‌صفحه" aria-label="تمام‌صفحه" onClick={fullscreen}><Expand size={17} /></button>
              </div>
            </div>

            <div className={`game-stage phase-${game.phase} backdrop-${level.backdrop} mode-${level.mode} film-${film ? 'on' : 'off'}`}>
              <canvas ref={canvasRef} aria-label={`بازی دوبعدی سرباز صفر، ${chapter.title}، مرحله ${persian(game.level + 1)}: ${level.title}. برای حرکت از کلیدهای جهت و برای پرش از فاصله استفاده کنید.`} />
              {game.phase !== 'cutscene' && (
                <div className="game-hud">
                  <div className="level-hud"><span className="hud-flag"><Flag size={19} fill="currentColor" /></span><div><strong>مرحله {persian(String(game.level + 1).padStart(2, '0'))}</strong><span>{game.phase === 'menu' ? chapter.face : level.title}</span></div></div>
                  <div className="score-hud">
                    {level.mode === 'precision'
                      ? <div className="death-chip" title="تعداد دفعاتی که افتادی"><Skull size={15} />{persian(game.deaths)}</div>
                      : <div className="heart-row">{[0, 1, 2].map((heart) => <PixelHeart key={heart} empty={game.lives <= heart} />)}</div>}
                    <span>{persian(String(game.score).padStart(5, '0'))}<small>امتیاز</small></span>
                  </div>
                </div>
              )}

              {game.phase === 'menu' && (
                <div className="start-screen">
                  <div className="start-eyebrow"><span />{level.chapter === 1 ? 'فصل اول: قبل از خدمت' : 'فصل دوم: در خدمت'}<span /></div>
                  <h2>سرباز صفر</h2>
                  <p>{firstTime ? 'یک نامه رسیده... و یک رفیق که هنوز نمی‌دونه.' : level.chapter === 1 ? 'قهرمان ما هنوز می‌خنده... تا چند صفحهٔ دیگه!' : 'قهرمان ما آماده‌ست... تقریباً!'}</p>
                  <button className="start-button" onClick={begin}><Play size={22} fill="currentColor" />{firstTime ? 'شروع ماجرا' : 'بزن بریم!'}<ArrowLeft size={22} /></button>
                  <span className="enter-hint">یا <kbd>ENTER</kbd> رو بزن · <button className="link-button" onClick={() => openModal('story')}>سینمای داستان</button></span>
                </div>
              )}

              {game.phase === 'playing' && (
                <>
                  {game.total > 0 && <div className="mission-hud"><span>{level.item === 'tea' ? <Coffee size={18} /> : <Flag size={17} />}</span><strong>{persian(game.collected)} <small>/ {persian(game.total)}</small></strong><span>{level.itemName}</span>{game.sugarTotal > 0 && <i className="sugar-chip" title="قند جایزه">قند {persian(game.sugar)}/{persian(game.sugarTotal)}</i>}</div>}
                  {game.total === 0 && game.sugarTotal > 0 && <div className="mission-hud"><span><Sparkles size={17} /></span><i className="sugar-chip lone">قند {persian(game.sugar)}/{persian(game.sugarTotal)}</i></div>}
                  {(game.double || game.dash) && level.mode !== 'boss' && <div className="ability-hud">{game.double && <span><ChevronsUp size={15} />پرش دوم</span>}{game.dash && <span><Zap size={15} />دَش (Shift)</span>}</div>}
                  <div className="time-hud">{persian(String(Math.floor(game.elapsed / 60)).padStart(2, '0'))}:{persian(String(Math.floor(game.elapsed % 60)).padStart(2, '0'))}</div>
                  {level.mode === 'stealth' && <div className={`detect-hud ${game.detect > 0.6 ? 'alarm' : ''}`} aria-label="نوار لو رفتن"><Eye size={17} /><div><span style={{ width: `${game.detect * 100}%` }} /></div></div>}
                  {level.boss && game.boss >= 0 && <div className="boss-bar"><strong>{game.bossName || level.boss.name}</strong><div><span style={{ width: `${game.boss * 100}%` }} /></div></div>}
                  {level.mode === 'boss' && <div className="super-hud" aria-label={`نوار ضربهٔ ویژه ${persian(Math.floor(game.super))} از ۵`}>
                    <div className="hp-card">{[0, 1, 2].map((h) => <PixelHeart key={h} empty={game.lives <= h} />)}</div>
                    {[0, 1, 2, 3, 4].map((n) => { const fill = Math.max(0, Math.min(1, game.super - n)); return <span key={n} className={`super-card ${fill >= 1 ? 'full' : ''}`}><i style={{ height: `${fill * 100}%` }} />{fill >= 1 && <b>EX</b>}</span>; })}
                  </div>}
                  {game.gap >= 0 && <div className={`chase-bar ${game.gap < 220 ? 'danger' : ''}`}><span>{level.chase?.kind === 'storm' ? 'طوفان' : 'مامان'}</span><div><span style={{ width: `${Math.max(4, Math.min(100, 100 - game.gap / 6))}%` }} /></div></div>}
                  {game.message && <div className={`dialogue ${heartMessage ? 'heart' : ''}`} key={game.message}><span className="dialogue-icon">{heartMessage ? <Heart size={19} fill="currentColor" /> : <Gamepad2 size={19} />}</span><p>{stripHeart(game.message)}</p></div>}
                  {level.mode !== 'boss' && <div className="level-progress"><span style={{ width: `${game.progress * 100}%` }} /></div>}
                  {game.banner && BANNERS[game.banner] && <div className={`banner-pop banner-${game.banner}`} key={game.banner} role="status"><span>{BANNERS[game.banner]}</span></div>}
                  {game.elapsed < 2.8 && level.mode !== 'boss' && (
                    <div className="level-card" key={game.level}>
                      <span>{chapter.title} · مرحله {persian(game.level + 1)} از {persian(LEVELS.length)}</span>
                      <strong>{level.title}</strong><em>{level.subtitle}</em>
                      <b>{MODE_LABEL[level.mode]} · {level.trait}</b>
                    </div>
                  )}
                </>
              )}
              {game.phase === 'gameover' && game.banner === '' && null}

              {game.phase === 'cutscene' && cut && (
                <div className={`cutscene ${cut.card ? 'is-card' : 'is-shot'}`} role="region" aria-label="سینمای داستان">
                  {cut.card && <div className="cut-card" key={`${cut.id}-${cut.shot}`}><div className="cut-frame">{cut.card.map((line, i) => <p key={i} style={{ animationDelay: `${0.25 + i * 0.55}s` }} className={i === 0 ? 'first' : ''}>{line}</p>)}</div></div>}
                  {!cut.card && cut.text && <div className={`cut-sub ${cut.heart ? 'heart' : ''}`} key={`${cut.id}-${cut.shot}`}><b>{cut.heart && <Heart size={14} fill="currentColor" />}{cut.who}</b><p>{cut.text}</p></div>}
                  <div className="cut-controls">
                    <span className="cut-dots" aria-hidden="true">{Array.from({ length: cut.total }, (_, i) => <i key={i} className={i === cut.shot ? 'on' : i < cut.shot ? 'done' : ''} />)}</span>
                    <button className="cut-next" onClick={() => gameRef.current?.advanceCutscene()}>ادامه<ChevronLeft size={15} /></button>
                    <button className="cut-skip" onClick={() => gameRef.current?.skipCutscene()}><SkipForward size={14} />رد کردن</button>
                  </div>
                </div>
              )}

              {game.phase === 'paused' && <div className="state-overlay"><div className="state-content"><Pause size={33} /><span className="state-eyebrow">استراحتِ بین دو دردسر</span><h2>چایی‌ات رو بخور!</h2><p>{level.mission}</p><button className="start-button" onClick={() => gameRef.current?.resume()}><Play size={20} fill="currentColor" />ادامهٔ مأموریت</button><button className="overlay-text-button" onClick={() => gameRef.current?.menu()}><Home size={16} />برگشت به شروع</button></div></div>}

              {game.phase === 'complete' && (
                <div className="state-overlay complete-overlay"><div className="state-content complete-cols">
                  <div className="complete-left">
                    <div className="grade-stamp" aria-label={`رتبه ${game.grade}`} data-grade={game.grade}><span>{game.grade}</span></div>
                    <div className="result-stars" role="img" aria-label={`${persian(game.stars)} ستاره از ۳`}>
                      {[1, 2, 3].map((n) => <Star key={n} size={32} className={n <= game.stars ? 'on' : ''} fill={n <= game.stars ? 'currentColor' : 'none'} style={{ animationDelay: `${0.2 + n * 0.22}s` }} />)}
                    </div>
                    <div className="result-grid">
                      <div><Timer size={14} /><b>{persian(String(Math.floor(game.elapsed / 60)).padStart(2, '0'))}:{persian(String(Math.floor(game.elapsed % 60)).padStart(2, '0'))}</b><span>زمان</span></div>
                      <div><Sparkles size={14} /><b>{persian(game.sugar)}/{persian(game.sugarTotal)}</b><span>قند</span></div>
                      <div><Heart size={14} /><b>{persian(level.mode === 'precision' ? game.deaths : game.hits)}</b><span>{level.mode === 'precision' ? 'افتادن' : 'ضربه'}</span></div>
                      {level.mode === 'boss' && <div><Zap size={14} /><b>{persian(game.parries)}</b><span>پری</span></div>}
                    </div>
                    <div className="result-score">{persian(game.score)}<span>امتیاز رفاقت</span></div>
                  </div>
                  <div className="complete-right">
                    <span className="state-eyebrow">{game.level === 4 ? 'مهمانی خداحافظی منتظره!' : game.level === 5 ? 'مُهر آخر خورد؛ اتوبوس منتظره' : lastLevel ? 'پایان ماجرا!' : level.mode === 'boss' ? 'ناک‌اوت!' : 'مأموریت با موفقیت تموم شد'}</span>
                    <h2>{lastLevel ? 'مرخصی مبارک، رفیق!' : game.level === 5 ? 'اعزام تأیید شد!' : level.mode === 'boss' ? 'باس شکست خورد!' : 'دمت گرم، قهرمان!'}</h2>
                    <p>{level.ending}</p>
                    {level.letter && <div className="letter"><Mail size={15} /><div><b>نامه از {level.letter.from}</b><p>{level.letter.text}</p><p className="ps">♥ {level.letter.ps}</p></div></div>}
                    <button className="start-button" onClick={nextAction}>{interlude}<ArrowLeft size={20} /></button>
                    <button className="overlay-text-button" onClick={() => gameRef.current?.menu()}>برگشت به شروع</button>
                  </div>
                </div></div>
              )}

              {game.phase === 'gameover' && (
                <div className="state-overlay"><div className="state-content">
                  <Heart size={35} /><span className="state-eyebrow">یه کوچولو اضافه‌خدمت خوردی!</span><h2>فدای سرت، رفیق!</h2>
                  {level.boss ? <><p>{game.bossName} هنوز سرپاست؛ ولی نزدیکی!</p><div className="ko-progress" aria-label="پیشرفت تا ناک‌اوت"><span style={{ width: `${Math.max(0, (1 - Math.max(0, game.boss)) * 100)}%` }} /><b>{persian(Math.round(Math.max(0, game.boss) * 100))}٪ تا ناک‌اوت مانده</b></div></>
                    : <p>سرباز که با سه تا دردسر جا نمی‌زنه. دوباره برو!</p>}
                  <button className="start-button" onClick={() => start()}><RotateCcw size={20} />دوباره امتحان می‌کنم</button><button className="overlay-text-button" onClick={() => gameRef.current?.menu()}>برگشت به شروع</button>
                </div></div>
              )}
            </div>
            <div className="console-status"><span><span className="status-dot" />{game.phase === 'menu' ? 'همه‌چیز برای یک خدمتِ به‌یادموندنی آماده‌ست' : game.phase === 'playing' ? level.mission : game.phase === 'cutscene' ? 'سینمای داستان · Enter: بعدی · Esc: رد کردن' : 'رفاقت ادامه دارد...'}</span><span className="pixel-label">NO WAR. JUST ADVENTURE.<i /></span></div>
            {touchControls('fullscreen-touch-controls')}
          </div>

          <div className="controls-strip">
            <div className="control-group"><span>حرکت</span><span className="keys" dir="ltr"><Key><ArrowLeft size={14} /></Key><Key><ArrowRight size={14} /></Key></span></div>
            <div className="control-group"><span>پرش / پری</span><Key wide>SPACE</Key></div>
            <div className="control-group"><span>تعامل / EX</span><Key>E</Key></div>
            <div className="control-group"><span>خم‌شدن</span><Key>S</Key></div>
            <div className="control-group hide-mobile"><span>دَش</span><Key wide>SHIFT</Key></div>
            <div className="control-group hide-mobile"><span>بالش</span><Key>F</Key></div>
            <div className="control-group hide-tablet"><span>توقف</span><Key wide>ESC</Key></div>
            <button className="help-link" onClick={() => openModal('help')}><HelpCircle size={17} />بار اولته؟ راهنما رو ببین<ChevronLeft size={15} /></button>
          </div>
          {touchControls()}
          <div className="friend-note"><span className="note-icon"><Sparkles size={16} /></span><p>این یه بازیه، نه خاطرات واقعی! هرگونه شباهت به رفیقت <strong>کاملاً عمدیه.</strong></p><span className="note-line" /><span className="made-for">ساخته‌شده برای خندیدن با هم</span></div>
        </section>

        <section className="levels-section page-width" id="levels" aria-labelledby="levels-title">
          <div className="section-heading"><div><span className="section-kicker"><span />مسیر پُرافتخار خدمت</span><h2 id="levels-title">دو فصل، چهارده بازیِ جدا.</h2></div><p>هر مرحله یه سبک؛ از همین‌جا انتخاب کن.<ArrowDown size={17} /></p></div>
          {CHAPTERS.map((ch) => (
            <div className="chapter" key={ch.id}>
              <div className="chapter-head">
                <span className="chapter-face"><img src={ch.id === 1 ? profile.before || FACE_BEFORE : profile.after || FACE_AFTER} alt={ch.face} /></span>
                <div><h3>{ch.title}</h3><p>{ch.subtitle}</p></div>
                <span className="chapter-count">{persian(LEVELS.filter((l) => l.chapter === ch.id && progress.completed.includes(l.id - 1)).length)} از {persian(LEVELS.filter((l) => l.chapter === ch.id).length)}</span>
              </div>
              <div className="levels-grid">
                {LEVELS.map((item, index) => {
                  if (item.chapter !== ch.id) return null;
                  const isCompleted = progress.completed.includes(index);
                  const earned = progress.stars?.[String(index)] ?? 0; const best = progress.grades?.[String(index)];
                  return (
                    <button key={item.id} className={`level-tile ${game.level === index ? 'selected' : ''} ${isCompleted ? 'is-completed' : ''} tile-${item.mode}`} onClick={() => selectLevel(index)} aria-label={`انتخاب مرحله ${persian(item.id)}: ${item.title}`} aria-pressed={game.level === index}>
                      <div className="level-art" style={{ backgroundImage: item.image.startsWith('linear') ? item.image : `url(${item.image})`, backgroundPosition: item.thumb, backgroundSize: 'cover' } as CSSProperties}>
                        <span className="level-number">{persian(String(item.id).padStart(2, '0'))}</span>
                        <span className="mode-chip">{MODE_LABEL[item.mode]}</span>
                        <span className="tile-stars" role="img" aria-label={`${persian(earned)} ستاره`}>{[1, 2, 3].map((n) => <Star key={n} size={13} className={n <= earned ? 'on' : ''} fill={n <= earned ? 'currentColor' : 'none'} />)}</span>
                        {best && <span className="tile-grade" aria-label={`بهترین رتبه ${best}`}>{best}</span>}
                        {isCompleted ? <span className="level-check"><Check size={14} /></span> : item.backdrop === 'night' || item.backdrop === 'rooftops' ? <Moon className="level-scene-icon" size={22} /> : null}
                        <span className="tile-play"><Play size={16} fill="currentColor" /></span>
                      </div>
                      <div className="level-info">
                        <span className="level-meta">{isCompleted ? 'مأموریت انجام شد' : `الهام از ${item.inspired}`}</span>
                        <h3>{item.title}</h3><p>{item.subtitle}</p>
                        <span className="level-trait"><span className={`level-dots d${item.difficulty}`}><i /><i /><i /></span>{item.trait}</span>
                        <span className="level-arrow"><ArrowLeft size={17} /></span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="levels-bottom"><span><Shield size={16} />ذخیرهٔ خودکار پیشرفت، روی همین مرورگر</span><span>{persian(progress.completed.length)} از {persian(LEVELS.length)} مأموریت · {persian(totalStars)} از {persian(LEVELS.length * 3)} ستاره<Flag size={15} /></span></div>
        </section>

        <section className="story-section page-width" aria-labelledby="story-title">
          <div className="story-doodle" aria-hidden="true"><Coffee /><span>اول چای، بعد خدمت!</span></div>
          <div><span className="section-kicker">تقدیم به همهٔ رفیق‌های در حال خدمت</span><h2 id="story-title">خدمت تموم می‌شه، رفاقت نه.</h2><p>از خداحافظی توی محله تا سلمانیِ پادگان و بنرِ «خوش برگشتی»؛ این‌بار قراره به همه‌ش بخندیم.</p></div>
          <div className="story-buttons"><button className="outline-button" onClick={() => openModal('story')}><Clapperboard size={18} />سینمای داستان<ArrowLeft size={18} /></button><button className="outline-button" onClick={() => openModal('character')}><UserRoundPen size={18} />چهره‌ها رو عوض کن<ArrowLeft size={18} /></button></div>
        </section>
      </main>

      <footer className="site-footer page-width"><a className="footer-brand" href="#game"><PixelHelmet />سرباز صفر<span>© ۲۰۲۶</span></a><p>بدون جنگ و جدیت؛ با کلی چای و رفاقت.</p><a className="download-link" href="/sarbaz-sefr.html" download="sarbaz-sefr.html"><Download size={16} />نسخهٔ آفلاین (HTML)</a></footer>
      {toast && <div className="toast" role="status"><CheckCircle2 size={19} />{toast}<button aria-label="بستن اعلان" onClick={() => setToast('')}><X size={16} /></button></div>}

      {modal && (
        <div className="modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <div className={`modal modal-${modal}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" dir="rtl">
            <button className="modal-close" aria-label="بستن پنجره" onClick={() => setModal(null)}><X size={21} /></button>

            {modal === 'help' && <>
              <span className="modal-icon"><Gamepad2 size={26} /></span><span className="section-kicker">دفترچهٔ راهنمای تازه‌واردها</span><h2 id="modal-title">هر مرحله یه بازیه!</h2>
              <p className="modal-description">وسایل رو جمع کن، از دردسر جاخالی بده و کنار تابلوی خروج E بزن. هر سبک یه قانون مخصوص خودش داره:</p>
              <div className="mode-list">
                <div><b>باس‌فایت (سه تا!)</b><span>F/J بالش، E ضربهٔ ویژه (کارت‌های پایین). چیزهای <u>صورتی</u> رو با Space در هوا «پری» کن تا کارت بگیری. Shift دَش = نامرئی لحظه‌ای.</span></div>
                <div><b>بالش‌پرانی</b><span>با F یا J بالش بزن؛ گربه، موش و گروهبان گیج می‌شن یا فرار می‌کنن. روی سرشون هم می‌شه پرید.</span></div>
                <div><b>مخفی‌کاری</b><span>مخروط دید رو نگاه کن. S کنار کمد/گیاه = قایم‌شدن. پشت سرِ نگهبان امنه.</span></div>
                <div><b>کاوش</b><span>نقشهٔ کوچیک بالاست. توانایی‌ها (پرش دوم، دَش) رو پیدا کن و برگرد سراغ جاهای بسته.</span></div>
                <div><b>فرار</b><span>نایست! گِل کندت می‌کنه، گودال‌ها باید پریده بشن.</span></div>
                <div><b>پرش دقیق</b><span>با Shift یا K دَش کن. افتادن جان نمی‌گیره؛ فقط عقب می‌ری.</span></div>
                <div><b>گفت‌وگو</b><span>کنار آدم‌ها E بزن تا حرف بزنن؛ حرف آخرِ رفیق‌ها رو تا تهش بشنو.</span></div>
              </div>
              <div className="help-grid">
                <div><span><Key>←</Key><Key>→</Key></span><strong>راه برو</strong><p>کلیدهای جهت یا A و D</p></div>
                <div><Key wide>SPACE</Key><strong>بپر / پری</strong><p>فاصله، W یا جهت بالا؛ رها کنی کوتاه می‌پری</p></div>
                <div><Key>E</Key><strong>حرف بزن / ضربهٔ ویژه</strong><p>کنار آدم‌ها و خروجی؛ در باس‌فایت EX</p></div>
                <div><Key wide>SHIFT</Key><strong>دَش</strong><p>یا K / X؛ در باس‌فایت از اول داری</p></div>
              </div>
              <div className="help-tip"><Film size={20} /><p>اگه جلوهٔ فیلم قدیمی (دانه، سوسو و خش) اذیتت می‌کنه، از دکمهٔ بالای صفحه خاموشش کن.</p></div>
              <button className="primary-button" onClick={() => { setModal(null); if (game.phase === 'paused') gameRef.current?.resume(); else if (game.phase === 'menu') begin(); }}>حله، بزن بریم!<ArrowLeft size={19} /></button>
              <span className="mobile-help-note">روی موبایل، دکمه‌های حرکت و پرش پایین بازی ظاهر می‌شن.</span>
            </>}

            {modal === 'story' && <>
              <span className="modal-icon"><Clapperboard size={26} /></span><span className="section-kicker">سینمای رفاقت</span><h2 id="modal-title">داستان، قاب به قاب</h2>
              <p className="modal-description">چهار فیلم کوتاه، به سبک فیلم‌های صامت. هر کدوم بعد از رسیدن به آن بخش از بازی باز می‌شه.</p>
              <div className="story-list">
                {storyList.map((scene) => { const open = storyUnlocked(scene.id); return (
                  <button key={scene.id} className={`story-item ${open ? '' : 'locked'}`} disabled={!open} onClick={() => { setModal(null); gameRef.current?.startCutscene(scene.id, true); scrollToGame(); }}>
                    <span className="story-icon">{open ? <Play size={16} fill="currentColor" /> : <Lock size={16} />}</span>
                    <span><b>{scene.title}</b><small>{open ? `${persian(scene.shots.length)} صحنه` : 'هنوز قفله'}</small></span>
                  </button>
                ); })}
              </div>
              <button className="primary-button" onClick={() => setModal(null)}>بستن<Check size={19} /></button>
            </>}

            {modal === 'character' && <>
              <span className="modal-icon"><UserRoundPen size={25} /></span><span className="section-kicker">پروندهٔ سرباز</span><h2 id="modal-title">قهرمان این ماجرا کیه؟</h2>
              <p className="modal-description">فصل اول با چهرهٔ «قبل از خدمت» و فصل دوم با چهرهٔ «در خدمت» بازی می‌شه. هر کدوم رو می‌تونی با عکس دلخواه عوض کنی.</p>
              <label className="input-label" htmlFor="soldier-name">اسم یا لقبی که صداش می‌زنید</label>
              <input className="name-input" id="soldier-name" maxLength={22} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="مثلاً: رفیق" />
              <div className="face-options">
                {([['before', 'فصل ۱ · قبل از خدمت', FACE_BEFORE, uploadBefore], ['after', 'فصل ۲ · در خدمت', FACE_AFTER, uploadAfter]] as const).map(([which, label, fallback, ref]) => (
                  <div className="face-option chosen" key={which}>
                    <span className="face-preview"><img src={draft[which] || fallback} alt={label} /></span>
                    <strong>{label}</strong>
                    <input type="file" accept="image/*" hidden ref={ref} onChange={(event) => { uploadPhoto(which, event.target.files?.[0]); event.target.value = ''; }} />
                    <button className="face-upload" onClick={() => ref.current?.click()}><Upload size={15} />عکس جدید</button>
                    {draft[which] && <button className="face-reset" onClick={() => setDraft((previous) => ({ ...previous, [which]: undefined }))}>برگشت به عکس اصلی</button>}
                  </div>
                ))}
              </div>
              {uploadError && <p className="upload-error" role="alert">{uploadError}</p>}
              <p className="privacy-note"><Shield size={14} />عکس فقط توی مرورگر خودت می‌مونه؛ جایی فرستاده نمی‌شه.</p>
              <button className="primary-button" onClick={() => { setProfile({ ...draft, name: draft.name.trim() || 'رفیق' }); setModal(null); setToast('پروندهٔ سرباز تکمیل شد. چه چهرهٔ مصممی!'); }}>همینه، اعزامش کن!<Check size={19} /></button>
            </>}

            {modal === 'about' && <>
              <span className="modal-icon"><PixelHelmet /></span><span className="section-kicker">یک بازی کوچک، برای یک رفاقت بزرگ</span><h2 id="modal-title">از محله تا پادگان، با خنده!</h2>
              <p className="about-lead">«سرباز صفر» یک کارتون بازی‌شدنی است. ظاهرش از انیمیشن‌های «شلنگی» دههٔ سی الهام گرفته؛ و هر مرحله‌اش از یکی از سبک‌های محبوب بازی‌های دوبعدی: گفت‌وگو، مخفی‌کاری، کاوش، فرار، پرش دقیق، بالش‌پرانی و باس‌فایت.</p>
              <div className="about-section"><h3>دو فصل، دو چهره</h3><p>فصل اول «قبل از خدمت» است؛ با لباس شخصی و چهرهٔ خندان و رفیق‌هایی که مسخره‌ات می‌کنن. فصل دوم «در خدمت» است؛ بعد از سلمانی، با لباس استتار و موی کوتاه. هر دو چهره از عکس‌های خود رفیقت ساخته شده.</p></div>
              <div className="about-section"><h3>واقعی یا الکی؟</h3><p>صبحگاه، آنکادر، اداره و چای آسایشگاه از تجربه‌های آشنا الهام گرفته‌اند؛ اما داستان، دیالوگ‌ها و اتفاقات کاملاً طنز و ساختگی‌اند. اینجا کسی آسیب نمی‌بیند؛ باس‌ها فقط خوابشان می‌برد یا مُهر می‌خورند.</p></div>
              <div className="about-section sources"><h3>برای حال‌وهوای واقعی‌تر خواندیم</h3>
                <a href="https://www.sziaei.ir/%D9%84%D9%88%D8%A7%D8%B2%D9%85-%D9%88-%D9%88%D8%B3%D8%A7%DB%8C%D9%84-%D9%84%D8%A7%D8%B2%D9%85-%D8%A8%D8%B1%D8%A7%DB%8C-%D8%A2%D9%85%D9%88%D8%B2%D8%B4%DB%8C-%D8%B3%D8%B1%D8%A8%D8%A7%D8%B2%DB%8C-%D9%86/" target="_blank" rel="noreferrer">روایت وسایل و زندگی دورهٔ آموزشی، سعید ضیایی<ArrowLeft size={14} /></a>
                <a href="/game-brief.txt" download>پرامپت و طرح ساخت بازی<Download size={14} /></a></div>
              <button className="primary-button" onClick={() => setModal(null)}>زنده باد رفاقت<Heart size={18} /></button>
            </>}
          </div>
        </div>
      )}
    </div>
  );
}
