export type Mode = 'run' | 'gun' | 'npc' | 'stealth' | 'explore' | 'escape' | 'precision' | 'boss';
export type CollectibleKind = 'tea' | 'paper' | 'blanket' | 'boot' | 'canteen' | 'key' | 'hat' | 'sock' | 'stamp' | 'gift';
export type Backdrop = 'street' | 'office' | 'bazaar' | 'rooftops' | 'day' | 'barracks' | 'mountain' | 'warehouse' | 'dusk' | 'night' | 'kitchen' | 'barber';
export type EnemyKind = 'sergeant' | 'officer' | 'cook' | 'clerk' | 'cat' | 'goat' | 'rat';
export type NpcKind = 'mother' | 'friend' | 'friend2' | 'friend3' | 'shop' | 'elder';
export type GroundStyle = 'sand' | 'wood' | 'concrete' | 'night' | 'rock' | 'road' | 'pavement' | 'lino' | 'stone' | 'tar' | 'painted';
export type DecorKind =
  | 'palm' | 'barrel' | 'tent' | 'lamp' | 'clothes' | 'boulder' | 'shrub' | 'sign' | 'table' | 'pot' | 'crates' | 'fence' | 'flag' | 'shelf'
  | 'tree' | 'bench' | 'car' | 'plant' | 'cabinet' | 'locker' | 'desk' | 'tank' | 'antenna' | 'kiosk' | 'stall';
export type Ambient = 'dust' | 'steam' | 'fireflies' | 'sand' | 'leaves' | 'petals' | 'stars';
export type ChaserKind = 'mother' | 'storm';
export type BossKind = 'clerk' | 'chef' | 'sergeant';

export interface Pt { x: number; y: number }
export interface Platform { x: number; y: number; w: number; h: number; kind: 'crate' | 'sandbag' | 'moving' | 'table' | 'bunk' | 'rock' | 'crumble' }
export interface Zone { x: number; w: number; kind: 'mud' | 'soap' | 'oil' }
export interface Hazard { x: number; w: number; kind: 'spikes' | 'glass' | 'wire' }
export interface Hide { x: number; kind: 'plant' | 'cabinet' | 'locker' | 'barrel' | 'shrub' }
export interface Patrol { x: number; range: number; kind: EnemyKind }
/** Lines that start with "♥ " are the sincere ones: the friends joke first, and mean it last. */
export interface Npc { x: number; kind: NpcKind; name: string; lines: string[] }
export interface Ability { x: number; y: number; kind: 'double' | 'dash' }
export interface Decor { kind: DecorKind; x: number; s?: number; text?: string }
export interface Letter { from: string; text: string; ps: string }

export interface Level {
  id: number;
  chapter: 1 | 2;
  mode: Mode;
  title: string;
  subtitle: string;
  mission: string;
  intro: string;
  ending: string;
  backdrop: Backdrop;
  image: string;
  thumb: string;
  width: number;
  startX: number;
  item: CollectibleKind;
  itemName: string;
  difficulty: 1 | 2 | 3;
  trait: string;
  inspired: string;
  exitLabel: string;
  par: number;
  letter?: Letter;
  pickups: Pt[];
  bonuses: Pt[];
  platforms: Platform[];
  gaps: { x: number; w: number }[];
  zones: Zone[];
  hazards: Hazard[];
  hides: Hide[];
  springs: number[];
  checkpoints: number[];
  patrols: Patrol[];
  npcs: Npc[];
  abilities: Ability[];
  grants: ('double' | 'dash')[];
  boss?: { kind: BossKind; name: string; hp: number };
  chase?: { kind: ChaserKind; from: number; to: number; ramp: number };
  tint?: string;
  ground: GroundStyle;
  ambient: Ambient;
  decor: Decor[];
}

export const GROUND = 420;

export const CHAPTERS = [
  { id: 1 as const, title: 'فصل اول: قبل از خدمت', subtitle: 'آزادی، مامان، رفیق‌ها، بازار و اداره نظام وظیفه', face: 'قبل از اعزام' },
  { id: 2 as const, title: 'فصل دوم: در خدمت', subtitle: 'پادگان، آشپز، گروهبان و راه طولانی مرخصی', face: 'بعد از اعزام' },
];

export const MODE_LABEL: Record<Mode, string> = {
  run: 'کلاسیک', gun: 'بالش‌پرانی', npc: 'گفت‌وگو', stealth: 'مخفی‌کاری', explore: 'کاوش', escape: 'فرار', precision: 'پرش دقیق', boss: 'باس‌فایت',
};

export const IMG: Partial<Record<Backdrop, string>> = {
  street: '/images/bg-street.webp', office: '/images/bg-office.webp', bazaar: '/images/bg-bazaar.webp', day: '/images/bg-day.webp', barracks: '/images/bg-barracks.webp',
  night: '/images/bg-night.webp', mountain: '/images/bg-mountain.webp', warehouse: '/images/bg-warehouse.webp', dusk: '/images/bg-dusk.webp',
  kitchen: '/images/bg-kitchen.webp', barber: '/images/bg-barber.webp',
};

export const PATROL_SPEED: Record<EnemyKind, number> = { sergeant: 0.8, officer: 0.9, cook: 0.8, clerk: 0.8, cat: 1.6, goat: 1.1, rat: 2.2 };
export const ENEMY_BOX: Record<EnemyKind, { w: number; h: number; sees: boolean }> = {
  sergeant: { w: 37, h: 108, sees: true }, officer: { w: 36, h: 106, sees: true }, cook: { w: 38, h: 112, sees: true }, clerk: { w: 36, h: 108, sees: true },
  cat: { w: 33, h: 46, sees: false }, goat: { w: 42, h: 68, sees: false }, rat: { w: 24, h: 26, sees: false },
};
export const ENEMY_HP: Record<EnemyKind, number> = { cat: 1, rat: 1, goat: 2, sergeant: 3, officer: 4, cook: 3, clerk: 3 };
export const SIGHT: Record<EnemyKind, number> = { sergeant: 230, officer: 250, cook: 220, clerk: 230, cat: 0, goat: 0, rat: 0 };
export const patrolX = (enemy: Patrol, index: number, time: number) => enemy.x + Math.sin(time * PATROL_SPEED[enemy.kind] + index) * enemy.range;

const P = (kind: Platform['kind'], x: number, y: number, w: number, h: number): Platform => ({ kind, x, y, w, h });
const D = (kind: DecorKind, xs: number[], extra: Partial<Decor> = {}): Decor[] => xs.map((x) => ({ kind, x, ...extra }));
const B = (...xy: number[]): Pt[] => xy.reduce<Pt[]>((list, value, i) => (i % 2 ? list : [...list, { x: value, y: xy[i + 1] }]), []);
const H = (kind: Hide['kind'], ...xs: number[]): Hide[] => xs.map((x) => ({ kind, x }));
const NONE = (): Pick<Level, 'pickups' | 'bonuses' | 'platforms' | 'gaps' | 'zones' | 'hazards' | 'hides' | 'springs' | 'checkpoints' | 'patrols' | 'npcs' | 'abilities' | 'grants'> => ({
  pickups: [], bonuses: [], platforms: [], gaps: [], zones: [], hazards: [], hides: [], springs: [], checkpoints: [], patrols: [], npcs: [], abilities: [], grants: [],
});

export const LEVELS: Level[] = [
  /* ============ فصل اول: قبل از خدمت ============ */
  {
    ...NONE(), id: 1, chapter: 1, mode: 'npc', title: 'محلهٔ خداحافظی', subtitle: 'رفیق‌هایی که مسخره می‌کنن... و نگرانن',
    mission: 'با ۶ نفر از آدم‌های محله خداحافظی کن؛ نزدیکشان برو و E بزن. حرف آخرِ رفیق‌ها رو دقت کن.',
    intro: 'رفیق (از دور): بیا ببینیم کی می‌خواد دهنش سرویس بشه!',
    ending: 'همه رو دیدی. حالا فقط اعزام مونده... و کلی دلتنگی!',
    backdrop: 'street', image: '/images/bg-street.webp', thumb: '40% 70%', width: 3900, startX: 140, item: 'gift', itemName: 'خداحافظی', difficulty: 1,
    trait: 'رفیق‌ها و دلتنگی', inspired: 'Stardew Valley', exitLabel: 'ایستگاه', par: 80,
    npcs: [
      { x: 620, kind: 'mother', name: 'مامان', lines: ['مامان: اومدی؟ بشین یه چایی بخور، بعد برو!', 'مامان: لباس گرم، جوراب پشمی، مسواک... همه رو گذاشتم توی ساک.', '♥ مامان: هر شب دعات می‌کنم. فقط... غذاتو بخور، باشه؟'] },
      { x: 1200, kind: 'friend', name: 'رفیق', lines: ['رفیق: به‌به! سرباز آینده! آماده‌ای که دهنت سرویس بشه؟', 'رفیق: گروهبانا قبل از خروس بیدارت می‌کنن، شبم قبل از خواب یه چیزی بهت می‌گن که تا صبح یادت نره!', '♥ رفیق: (آروم) ...هوا سرد می‌شه. لباس گرم ببر. جدی می‌گم.'] },
      { x: 1800, kind: 'friend2', name: 'رفیق', lines: ['رفیق: شنیدم روز اول یه ماشین نمره‌صفر می‌کشن رو سرت. خداحافظ این موها!', 'رفیق: اون‌جا همه‌چی خاکی‌رنگه: لباس، پوتین، غذا... حتی چای! تا عادت کنی، دهنت سرویس می‌شه!', '♥ رفیق: ببین... هر وقت دلت خواست زنگ بزنی، من بیدارم. هر ساعتی.'] },
      { x: 2350, kind: 'shop', name: 'مغازه‌دار', lines: ['مغازه‌دار: جوون! برای راه آدامس بگیر. روز اول لازمت می‌شه.', 'مغازه‌دار: پولشو نمی‌خوام! فقط یادت نره: نسیه‌هات همه ثبته!', '♥ مغازه‌دار: برگشتی، اولین چای مهمون منه.'] },
      { x: 2900, kind: 'friend3', name: 'رفیق', lines: ['رفیق: من یه بار یه گروهبان دیدم؛ از ده متری فهمیدم دهنم سرویس می‌شه!', 'رفیق: اگه گفتن «ده تا شنا»، تو بیست‌تا برو. دهنشون بسته می‌شه!', '♥ رفیق: ...محله همین‌جاست. ما هم. یادت نره.'] },
      { x: 3400, kind: 'elder', name: 'حاجی', lines: ['حاجی: ما وقتی رفتیم، پادگان یه حیاط بود و یه گروهبان.', 'حاجی: یه نصیحت: به همه «بله قربان» بگو و فکر خودتو بکن.', '♥ حاجی: دو سال زود می‌گذره، پسرم. ما همین‌جاییم.'] },
    ],
    bonuses: B(330, 340, 520, 330, 780, 300, 1020, 340, 1380, 340, 1650, 300, 1960, 340, 2200, 330, 2540, 340, 2760, 340, 3050, 330, 3250, 340, 3560, 340),
    platforms: [P('crate', 900, 362, 90, 58), P('crate', 1500, 358, 100, 62), P('crate', 2100, 360, 100, 60), P('table', 2650, 340, 120, 80), P('crate', 3150, 350, 100, 70)],
    checkpoints: [1500, 2500],
    patrols: [{ x: 1050, range: 60, kind: 'cat' }, { x: 2480, range: 50, kind: 'cat' }],
    ground: 'pavement', ambient: 'petals', tint: 'rgba(255,200,120,0.10)',
    decor: [
      ...D('sign', [270], { text: 'محله' }), ...D('tree', [380, 1100, 1850, 2700, 3550]), ...D('bench', [780, 2250]), ...D('lamp', [480, 1550, 2550, 3300]),
      ...D('car', [760, 3050]), ...D('kiosk', [2440]), ...D('shrub', [1350, 3150]), ...D('barrel', [2000]),
    ],
  },
  {
    ...NONE(), id: 2, chapter: 1, mode: 'stealth', title: 'اداره نظام وظیفه', subtitle: 'ساعت اداری تمام شد... یا هنوز نه؟',
    mission: '۳ مُهر تأیید را جمع کن. جلوی دید کارمندها نایست؛ با S پشت گیاه و کمد قایم شو.',
    intro: 'کارمند: ساعت کاری تموم شد! (ساعت ده صبحه.)',
    ending: 'همه مهرها خورد. برگهٔ اعزامت رسماً تأیید شد... متأسفانه.',
    backdrop: 'office', image: '/images/bg-office.webp', thumb: '45% 62%', width: 3600, startX: 140, item: 'stamp', itemName: 'مهر', difficulty: 2,
    trait: 'دید کارمند و پناهگاه', inspired: 'Mark of the Ninja', exitLabel: 'پنجرهٔ خروج', par: 60,
    pickups: B(1250, 356, 1900, 240, 3150, 356),
    bonuses: B(700, 340, 960, 330, 1500, 340, 1760, 200, 2050, 200, 2320, 340, 2650, 340, 3000, 340, 3350, 340),
    platforms: [P('crate', 1640, 350, 70, 70), P('table', 1730, 285, 330, 18)],
    hides: [...H('plant', 560, 1000, 1560, 1980, 2560, 2880, 3000), ...H('cabinet', 760, 900, 1500, 1830, 2110, 2300, 2750, 3350)],
    checkpoints: [1150, 2150, 2950],
    patrols: [{ x: 880, range: 130, kind: 'clerk' }, { x: 1960, range: 140, kind: 'clerk' }, { x: 2840, range: 110, kind: 'clerk' }, { x: 1400, range: 50, kind: 'rat' }],
    ground: 'lino', ambient: 'dust',
    decor: [
      ...D('sign', [270], { text: 'اداره' }), ...D('desk', [420, 1200, 2150, 3200]), ...D('plant', [660, 1100]), ...D('cabinet', [900, 1700, 2450]), ...D('bench', [2000, 2900]), ...D('lamp', [1400, 3350]),
    ],
  },
  {
    ...NONE(), id: 3, chapter: 1, mode: 'explore', title: 'بازار بزرگ', subtitle: 'اول کفش پرنده، بعد فهرست خرید',
    mission: '۴ جوراب از فهرست خرید را پیدا کن. کفش پرنده را بردار تا پرش دوم باز شود. (از وسط نقشه شروع می‌کنی.)',
    intro: 'غرفه‌دار: جورابِ پشمی؟ ته بازار! کفش پرنده؟ اون سمت چپ...',
    ending: 'فهرست خرید تکمیل شد. فقط یادت رفته بود «صبر» هم بخری.',
    backdrop: 'bazaar', image: '/images/bg-bazaar.webp', thumb: '50% 70%', width: 3800, startX: 1700, item: 'sock', itemName: 'جوراب', difficulty: 2,
    trait: 'پرش دوم و برگشت', inspired: 'Hollow Knight', exitLabel: 'خروج بازار', par: 90,
    abilities: [{ x: 420, y: 350, kind: 'double' }],
    pickups: B(1180, 356, 960, 195, 2430, 170, 3330, 50),
    bonuses: B(520, 340, 700, 300, 820, 250, 1340, 330, 1560, 340, 2000, 340, 2250, 340, 2780, 340, 2950, 330, 3080, 190, 3500, 340),
    platforms: [P('crate', 600, 360, 80, 60), P('crate', 740, 300, 90, 120), P('table', 900, 240, 150, 18), P('crate', 1300, 340, 100, 80), P('table', 2350, 215, 170, 18), P('crate', 2950, 330, 90, 90), P('table', 3080, 235, 130, 18), P('table', 3260, 95, 150, 18)],
    springs: [2700], checkpoints: [1000, 2400, 3000],
    patrols: [{ x: 1100, range: 60, kind: 'rat' }, { x: 1950, range: 70, kind: 'cat' }, { x: 3000, range: 50, kind: 'rat' }],
    ground: 'stone', ambient: 'dust', tint: 'rgba(255,214,150,0.08)',
    decor: [
      ...D('sign', [260], { text: 'بازار' }), ...D('stall', [500, 1050, 1500, 2100, 2650, 3450]), ...D('pot', [800]), ...D('lamp', [1250, 2300, 3250]), ...D('crates', [1800, 3200]), ...D('shelf', [2500]),
    ],
  },
  {
    ...NONE(), id: 4, chapter: 1, mode: 'escape', title: 'فرار از بدرقه', subtitle: 'مامان دمپایی‌به‌دست پشت سرته!',
    mission: 'بدو! تا ایستگاه نایست. جلوی گِل کند می‌شوی و از چالهٔ فاضلاب باید بپری.',
    intro: 'مامان: صبر کن پسرم! یه چیزی یادم رفت بگم... پنجاه تا!',
    ending: 'رسیدی ایستگاه! مامان دور شد... با یه کیسه خوراکی در دست.',
    backdrop: 'street', image: '/images/bg-street.webp', thumb: '85% 70%', width: 4200, startX: 200, item: 'gift', itemName: 'ایستگاه', difficulty: 2,
    trait: 'تعقیب بدون توقف', inspired: 'Ori (فرار)', exitLabel: 'ترمینال', par: 30,
    chase: { kind: 'mother', from: 190, to: 240, ramp: 55 },
    bonuses: B(450, 340, 600, 300, 900, 300, 1400, 340, 1700, 260, 2100, 340, 2550, 300, 2650, 300, 3050, 340, 3350, 280, 3650, 340, 3950, 340),
    platforms: [P('crate', 700, 358, 80, 62), P('crate', 1750, 350, 90, 70), P('crate', 1980, 358, 80, 62), P('crate', 2800, 355, 80, 65), P('crate', 3830, 352, 90, 68)],
    gaps: [{ x: 1150, w: 130 }, { x: 2350, w: 150 }, { x: 3450, w: 140 }],
    zones: [{ x: 1480, w: 140 }, { x: 3100, w: 150 }].map((z) => ({ ...z, kind: 'mud' as const })),
    checkpoints: [1000, 1900, 2800, 3650],
    patrols: [{ x: 2150, range: 40, kind: 'cat' }, { x: 3250, range: 40, kind: 'rat' }],
    ground: 'pavement', ambient: 'petals', tint: 'rgba(255,140,80,0.14)',
    decor: [...D('tree', [350, 1300, 2200, 3300]), ...D('car', [900, 2650]), ...D('lamp', [600, 1700, 2900, 3950]), ...D('bench', [1450]), ...D('shrub', [2050, 3550]), ...D('kiosk', [3750])],
  },
  {
    ...NONE(), id: 5, chapter: 1, mode: 'precision', title: 'بام‌های شهر', subtitle: 'مهمانی خداحافظی، سه کوچه بالاتر!',
    mission: 'روی بام‌ها بپر و با Shift دَش کن. ۳ کادو را بردار و به مهمانی برس. افتادن فقط یه قدم عقب‌نشینی‌ست.',
    intro: 'رفیق (از پایین): بپر! بپر! کیک داره سرد می‌شه!',
    ending: 'رسیدی. شمع‌ها رو فوت کردی... و آرزو کردی گروهبانت مهربون باشه.',
    backdrop: 'rooftops', image: 'linear-gradient(180deg,#2a2160 0%,#8a3a7c 52%,#f09a5a 100%)', thumb: '50% 50%', width: 4500, startX: 140, item: 'gift', itemName: 'کادو', difficulty: 3,
    trait: 'دَش و پرش دقیق', inspired: 'Celeste / Super Meat Boy', exitLabel: 'مهمانی', par: 60,
    grants: ['dash'],
    pickups: B(1215, 330, 2520, 254, 3605, 356),
    bonuses: B(300, 330, 520, 270, 900, 340, 1150, 300, 1580, 340, 1990, 300, 2090, 280, 2450, 340, 2780, 300, 3200, 340, 3400, 300, 3800, 300, 4000, 340),
    gaps: [{ x: 420, w: 190 }, { x: 1080, w: 270 }, { x: 1900, w: 270 }, { x: 2650, w: 280 }, { x: 3290, w: 260 }, { x: 3660, w: 270 }],
    platforms: [P('crumble', 1150, 372, 70, 16), P('crumble', 1260, 372, 70, 16), P('crumble', 1950, 365, 70, 16), P('crumble', 2060, 335, 70, 16), P('crumble', 2480, 300, 90, 16)],
    hazards: [{ x: 760, w: 100, kind: 'glass' }, { x: 1500, w: 110, kind: 'spikes' }, { x: 2300, w: 110, kind: 'wire' }, { x: 3040, w: 90, kind: 'glass' }, { x: 4070, w: 100, kind: 'spikes' }],
    checkpoints: [650, 1400, 2210, 2960, 3600, 3960],
    ground: 'tar', ambient: 'stars',
    decor: [...D('tank', [320, 900, 1600, 2350, 3100, 4100]), ...D('antenna', [600, 1250, 2000, 2800, 3700]), ...D('clothes', [1700, 3300]), ...D('barrel', [780, 2550]), ...D('lamp', [4300])],
  },
  {
    ...NONE(), id: 6, chapter: 1, mode: 'boss', title: 'کارمندِ بی‌حوصله', subtitle: 'باس فصل اول: «بعداً تشریف بیاورید!»',
    mission: 'F یا J: مُهر پرتاب کن. هواپیماهای کاغذی را با پرش یا خم‌شدن رد کن. روی چیزهای صورتی در هوا Space بزن (پری)؛ E = ضربهٔ ویژه.',
    intro: 'کارمند: برگه‌ات ناقصه. نه، کامله. نه، ناقصه! فردا بیا.',
    ending: 'مُهر «تأیید شد» خورد! برگهٔ اعزام در دستته... و راه برگشتی نیست.',
    backdrop: 'office', image: '/images/bg-office.webp', thumb: '70% 70%', width: 1280, startX: 140, item: 'stamp', itemName: 'تأییدیه', difficulty: 3,
    trait: 'سه فاز، پری و ضربهٔ ویژه', inspired: 'Cuphead', exitLabel: '', par: 85,
    grants: ['dash'],
    boss: { kind: 'clerk', name: 'کارمند بی‌حوصله', hp: 140 },
    ground: 'lino', ambient: 'dust',
    decor: [...D('cabinet', [260]), ...D('plant', [90])],
  },

  /* ============ فصل دوم: در خدمت ============ */
  {
    ...NONE(), id: 7, chapter: 2, mode: 'gun', title: 'روز اعزام', subtitle: 'سلام پادگان، خداحافظ موها!',
    mission: '۳ برگه را جمع کن. با F یا J بالش پرتاب کن تا گربه و گروهبان گیج شوند. به دروازه برس و E بزن.',
    intro: 'گروهبان: سرباز! اول مدارکت، بعد خاطراتت! (و اون بالش مال ماست.)',
    ending: 'تبریک! رسماً وارد شدی. راه برگشت؟ فعلاً نداریم!',
    backdrop: 'day', image: '/images/bg-day.webp', thumb: '28% 78%', width: 3000, startX: 140, item: 'paper', itemName: 'برگه', difficulty: 1,
    trait: 'اولین بالش‌پرانی', inspired: 'Cuphead (Run & Gun)', exitLabel: 'خروج', par: 55,
    letter: { from: 'رفیق', text: 'عکستو با موی کوتاه دیدم! خداحافظ جنتلمن‌ها. دهنت هنوز سالمه یا سرویس شد؟', ps: 'راستی... جدی می‌پرسم: خوبی؟' },
    pickups: B(420, 366, 1160, 278, 2050, 358),
    bonuses: B(560, 300, 640, 290, 850, 360, 1110, 285, 1230, 285, 1400, 360, 1700, 300, 1900, 360, 2270, 320, 2600, 295, 2780, 360),
    platforms: [P('crate', 650, 364, 78, 56), P('sandbag', 1050, 328, 180, 24), P('crate', 1640, 356, 90, 64), P('sandbag', 2220, 366, 100, 54), P('crate', 2560, 350, 90, 70)],
    gaps: [{ x: 1300, w: 100 }], zones: [{ x: 1830, w: 130, kind: 'mud' }], checkpoints: [1250, 2150],
    patrols: [{ x: 900, range: 50, kind: 'rat' }, { x: 1560, range: 90, kind: 'sergeant' }, { x: 2150, range: 60, kind: 'cat' }, { x: 2680, range: 60, kind: 'officer' }],
    ground: 'sand', ambient: 'dust',
    decor: [...D('flag', [190]), ...D('sign', [360], { text: 'ثبت‌نام' }), ...D('palm', [270, 890, 1900, 2820]), ...D('barrel', [560, 1380, 2150]), ...D('tent', [1790]), ...D('lamp', [1250, 2500]), ...D('shrub', [800, 1520, 2330]), ...D('fence', [2000, 2700])],
  },
  {
    ...NONE(), id: 8, chapter: 2, mode: 'stealth', title: 'بازرسی آسایشگاه', subtitle: 'آنکادر یعنی همین، تقریباً!',
    mission: '۴ پتو را جمع کن. جلوی دید گروهبان نایست؛ با S پشت کمد قایم شو. نوار بالا پُر شود، لو می‌روی.',
    intro: 'گروهبان: این تخت آنکادره یا نقشهٔ کوه‌های زاگرس؟!',
    ending: 'آسایشگاه برق می‌زنه! البته فعلاً تا بازرسی بعدی.',
    backdrop: 'barracks', image: '/images/bg-barracks.webp', thumb: '45% 75%', width: 3600, startX: 140, item: 'blanket', itemName: 'پتو', difficulty: 2,
    trait: 'کمد، S و نوار لو رفتن', inspired: 'Mark of the Ninja', exitLabel: 'درِ خروج', par: 60,
    letter: { from: 'رفیق', text: 'شنیدم تخت‌ها رو با خط‌کش آنکادر می‌کنن! تو که تخت خودتم مرتب نمی‌کردی!', ps: 'هر وقت دلت تنگ شد، بدون ما هم دلمون تنگ شده.' },
    pickups: B(1200, 356, 1750, 240, 2400, 356, 3200, 356),
    bonuses: B(600, 340, 900, 340, 1400, 340, 1650, 200, 1950, 200, 2250, 340, 2650, 340, 2950, 340, 3400, 340),
    platforms: [P('crate', 1560, 350, 70, 70), P('table', 1650, 285, 330, 18)],
    hides: [...H('locker', 520, 760, 980, 1500, 1740, 1870, 2000, 2150, 2480, 2900, 3350), ...H('barrel', 1100, 2700)],
    checkpoints: [1100, 2050, 2800],
    patrols: [{ x: 850, range: 120, kind: 'sergeant' }, { x: 1850, range: 130, kind: 'officer' }, { x: 2650, range: 110, kind: 'sergeant' }, { x: 1350, range: 50, kind: 'rat' }, { x: 3050, range: 50, kind: 'rat' }],
    ground: 'wood', ambient: 'dust', tint: 'rgba(255,210,150,0.06)',
    decor: [...D('sign', [260], { text: 'بازرسی' }), ...D('crates', [700, 2000, 3150]), ...D('shelf', [350, 2350]), ...D('table', [1450, 2850]), ...D('flag', [3450])],
  },
  {
    ...NONE(), id: 9, chapter: 2, mode: 'boss', title: 'آشپزِ بزرگ', subtitle: 'باس سلف: «امروز منو سورپرایزه!»',
    mission: 'F/J = بالش. از دیگ‌های پرنده بپر و زیر ملاقه‌ها خم شو. چیزهای صورتی رو با Space در هوا «پری» کن؛ E = ضربهٔ ویژه.',
    intro: 'آشپز: سورپرایز امروز؟ هر چی ته دیگ مونده!',
    ending: 'آشپز تسلیم شد: «باشه باشه... دفعهٔ بعد نمک رو هم می‌ریزم.»',
    backdrop: 'kitchen', image: '/images/bg-kitchen.webp', thumb: '60% 60%', width: 1280, startX: 140, item: 'tea', itemName: 'چای', difficulty: 3,
    trait: 'دیگ، ملاقه و سوپ جوشان', inspired: 'Cuphead', exitLabel: '', par: 95,
    letter: { from: 'رفیق', text: 'غذای سلف چطوره؟ می‌گن اسم غذاها یکیه و مزه‌هاشون صد جور!', ps: 'درست بخور، باشه؟ نمی‌خوام لاغر برگردی.' },
    grants: ['dash'],
    boss: { kind: 'chef', name: 'آشپزِ بزرگ', hp: 160 },
    ground: 'painted', ambient: 'steam',
    decor: [...D('shelf', [110]), ...D('pot', [200])],
  },
  {
    ...NONE(), id: 10, chapter: 2, mode: 'precision', title: 'مانور کوهستان', subtitle: 'ارتفاع زیاد، حوصله کم!',
    mission: 'از دره‌ها و سیم‌خاردار بپر و با Shift دَش کن. ۴ قمقمه را پیدا کن. افتادن فقط یک قدم عقب‌نشینی‌ست.',
    intro: 'گروهبان: کوه که بلند نیست، فقط شما کوتاهید!',
    ending: 'قله فتح شد! حالا فقط راه برگشت مونده...',
    backdrop: 'mountain', image: '/images/bg-mountain.webp', thumb: '40% 62%', width: 4900, startX: 140, item: 'canteen', itemName: 'قمقمه', difficulty: 3,
    trait: 'دره، سیم‌خاردار و سنگِ ریزشی', inspired: 'Celeste', exitLabel: 'قله', par: 70,
    letter: { from: 'مامان', text: 'پسرم، شنیدم رفتین کوه! شیرینی ته ساکت رو دیدی؟', ps: 'مواظب خودت باش. فقط همین.' },
    grants: ['dash'],
    pickups: B(500, 300, 2185, 300, 2895, 300, 4375, 300),
    bonuses: B(300, 340, 760, 330, 1120, 330, 1400, 280, 1650, 340, 1900, 330, 2420, 330, 2700, 330, 3080, 330, 3380, 330, 3650, 260, 3880, 330, 4150, 330, 4600, 330),
    gaps: [{ x: 560, w: 190 }, { x: 1260, w: 270 }, { x: 2050, w: 270 }, { x: 2820, w: 150 }, { x: 3470, w: 280 }, { x: 4240, w: 270 }],
    platforms: [P('crumble', 1330, 370, 80, 16), P('crumble', 1440, 340, 70, 16), P('crumble', 2120, 370, 80, 16), P('crumble', 2230, 335, 70, 16)],
    hazards: [{ x: 950, w: 110, kind: 'wire' }, { x: 1740, w: 110, kind: 'spikes' }, { x: 2520, w: 100, kind: 'wire' }, { x: 3180, w: 90, kind: 'spikes' }, { x: 3950, w: 90, kind: 'wire' }],
    patrols: [{ x: 1650, range: 40, kind: 'goat' }],
    checkpoints: [820, 1140, 1920, 2400, 2700, 3050, 3340, 3830, 4120, 4600],
    ground: 'rock', ambient: 'leaves',
    decor: [...D('boulder', [380, 1150, 1950, 2750, 3400, 4100, 4700]), ...D('shrub', [650, 1600, 2450, 3100, 3850, 4650]), ...D('sign', [270], { text: 'مانور' }), ...D('flag', [4800])],
  },
  {
    ...NONE(), id: 11, chapter: 2, mode: 'explore', title: 'انبار تدارکات', subtitle: 'کلیدش دست کیه؟ پرش دوم و دَش!',
    mission: '۴ کلید انبار را پیدا کن. اول پرش دوم، بعد دَش را بردار و به جاهای قبلی برگرد. (از وسط شروع می‌کنی.)',
    intro: 'افسر: هر چی گم شده، ته انباره. هر چی ته انباره، گم شده!',
    ending: 'درِ انبار باز شد! تهش یه جفت جوراب بود... همین.',
    backdrop: 'warehouse', image: '/images/bg-warehouse.webp', thumb: '35% 70%', width: 4000, startX: 2000, item: 'key', itemName: 'کلید', difficulty: 3,
    trait: 'دو توانایی، برگشت به عقب', inspired: 'Hollow Knight', exitLabel: 'درِ انبار', par: 90,
    letter: { from: 'رفیق', text: 'توی انبار گم نشی! (می‌دونم، توی خونه هم گم می‌شدی.)', ps: 'هر شب قبل از خواب یه دعا برات می‌کنم. نخند.' },
    abilities: [{ x: 1400, y: 350, kind: 'double' }, { x: 3030, y: 160, kind: 'dash' }],
    pickups: B(1700, 356, 2450, 160, 300, 356, 3600, 356),
    bonuses: B(1250, 340, 1550, 340, 1850, 340, 2200, 330, 2300, 160, 2700, 340, 2900, 330, 3250, 330, 3400, 340, 450, 330, 150, 340, 800, 260),
    gaps: [{ x: 600, w: 300 }],
    platforms: [P('table', 2350, 210, 200, 18), P('table', 2950, 205, 170, 18), P('crate', 3220, 340, 100, 80)],
    zones: [{ x: 3350, w: 150, kind: 'oil' }], springs: [3150], checkpoints: [1100, 2200, 3300],
    patrols: [{ x: 1900, range: 60, kind: 'rat' }, { x: 2750, range: 60, kind: 'rat' }, { x: 3550, range: 70, kind: 'officer' }],
    ground: 'concrete', ambient: 'dust', tint: 'rgba(255,225,160,0.06)',
    decor: [...D('sign', [260], { text: 'انبار' }), ...D('shelf', [420, 1050, 2100, 3700]), ...D('crates', [900, 1550, 2650, 3150]), ...D('barrel', [1300, 3050]), ...D('lamp', [700, 1900, 2900])],
  },
  {
    ...NONE(), id: 12, chapter: 2, mode: 'escape', title: 'طوفان شن', subtitle: 'دیوارِ خاک پشت سرته!',
    mission: 'نایست! طوفان از پشت می‌آید. از گل‌ولای و دره‌ها بپر و قبل از رسیدن طوفان به پناهگاه برس.',
    intro: 'گروهبان: کلاه‌ها رو محکم بگیرید! بدوووو!',
    ending: 'دروازه رو بستی و طوفان پشت در موند. فقط یه کم شن توی پوتینته.',
    backdrop: 'dusk', image: '/images/bg-dusk.webp', thumb: '45% 62%', width: 4600, startX: 200, item: 'hat', itemName: 'دروازه', difficulty: 3,
    trait: 'دیوار طوفان', inspired: 'Ori (فرار)', exitLabel: 'پناهگاه', par: 30,
    letter: { from: 'رفیق', text: 'خبر رسید یه طوفان خاک بوده! کلاهتو محکم بگیر، سرباز دماغ‌دار!', ps: 'خبر بده زنده‌ای. فقط یه پیام. فقط یه کلمه.' },
    chase: { kind: 'storm', from: 205, to: 255, ramp: 60 },
    bonuses: B(450, 340, 800, 300, 1100, 340, 1500, 300, 1900, 340, 2300, 260, 2700, 340, 3100, 300, 3500, 340, 3900, 300, 4200, 340),
    platforms: [P('rock', 650, 355, 80, 65), P('crate', 1750, 350, 90, 70), P('rock', 2050, 345, 80, 75), P('crate', 3000, 355, 80, 65), P('rock', 4000, 352, 90, 68)],
    gaps: [{ x: 1150, w: 140 }, { x: 2400, w: 150 }, { x: 3550, w: 150 }],
    zones: [{ x: 1450, w: 130, kind: 'mud' }, { x: 3200, w: 140, kind: 'mud' }, { x: 4250, w: 120, kind: 'mud' }],
    checkpoints: [1000, 1950, 2900, 3800],
    patrols: [{ x: 2250, range: 50, kind: 'goat' }, { x: 3400, range: 50, kind: 'rat' }],
    ground: 'sand', ambient: 'sand', tint: 'rgba(224,160,80,0.22)',
    decor: [...D('palm', [350, 1350, 2700, 4400]), ...D('shrub', [900, 1800, 2900, 3750]), ...D('boulder', [1650, 3300]), ...D('tent', [2200]), ...D('flag', [4500]), ...D('barrel', [550, 2600])],
  },
  {
    ...NONE(), id: 13, chapter: 2, mode: 'gun', title: 'نگهبانی شب', subtitle: 'رمز شب: من خواب نیستم!',
    mission: '۴ چای پیدا کن و تا صبح زنده بمان. بالش‌هایت را (F/J) برای هر کسی که تو تاریکی می‌آید نگه دار.',
    intro: 'هم‌خدمتی: اگه سایه‌ای تکون خورد، اول رمز شب بپرس... بعد بالش بزن!',
    ending: 'تا صبح بیدار موندی. حالا وقت صبحگاهه!',
    backdrop: 'night', image: '/images/bg-night.webp', thumb: '60% 70%', width: 4400, startX: 140, item: 'tea', itemName: 'چای', difficulty: 3,
    trait: 'تاریکی و موج دشمن', inspired: 'Metal Slug / Cuphead', exitLabel: 'پست نگهبانی', par: 70,
    letter: { from: 'رفیق', text: 'نگهبانی شب؟ مواظب باش خوابت نبره، که اگه برد دهنت سرویس می‌شه!', ps: 'من اینجا هر شب تا دیروقت بیدارم. تو هم بیدار باش؛ ما همراهتیم.' },
    pickups: B(520, 354, 1560, 282, 2650, 350, 3720, 304),
    bonuses: B(300, 340, 700, 310, 900, 360, 1200, 300, 1300, 300, 1800, 340, 2100, 330, 2300, 300, 2800, 340, 3100, 300, 3300, 340, 3900, 340, 4100, 330),
    platforms: [P('sandbag', 700, 360, 130, 60), P('sandbag', 1460, 330, 200, 24), P('crate', 2000, 354, 110, 66), P('sandbag', 2540, 356, 210, 64), P('crate', 3000, 350, 100, 70), P('sandbag', 3600, 330, 200, 24)],
    gaps: [{ x: 3300, w: 120 }], checkpoints: [1200, 2300, 3200],
    patrols: [{ x: 950, range: 80, kind: 'cat' }, { x: 1250, range: 60, kind: 'rat' }, { x: 1750, range: 90, kind: 'goat' }, { x: 2250, range: 70, kind: 'sergeant' }, { x: 2900, range: 60, kind: 'rat' }, { x: 3150, range: 90, kind: 'officer' }, { x: 3950, range: 100, kind: 'sergeant' }],
    ground: 'night', ambient: 'fireflies',
    decor: [...D('lamp', [350, 1000, 1700, 2400, 3100, 3900]), ...D('tent', [800, 2900]), ...D('barrel', [560, 1450, 2150]), ...D('fence', [1700, 3300]), ...D('palm', [250, 1250, 3650]), ...D('flag', [4300])],
  },
  {
    ...NONE(), id: 14, chapter: 2, mode: 'boss', title: 'سرگروهبانِ بزرگ', subtitle: 'باس نهایی: دمپایی، پوتین و سوت!',
    mission: 'F/J = بالش. از پوتین‌ها و موج سوت جاخالی بده، چیزهای صورتی رو با Space «پری» کن و E = ضربهٔ ویژه. تا خوابش ببره!',
    intro: 'سرگروهبان: مرخصی؟ اول باید از روی من رد بشی!',
    ending: 'سرگروهبان خوابش برد! مرخصی تأیید شد. چای مهمون من!',
    backdrop: 'night', image: '/images/bg-night.webp', thumb: '60% 70%', width: 1280, startX: 140, item: 'paper', itemName: 'مرخصی', difficulty: 3,
    trait: 'سه فاز، پوتین و سوت', inspired: 'Cuphead', exitLabel: '', par: 110,
    letter: { from: 'همهٔ رفقا', text: 'خبر مرخصی‌ت رسید! بنر زدیم، کیک گرفتیم؛ دهنت اگه سرویس شده، ما درستش می‌کنیم!', ps: 'زود بیا... ما منتظریم.' },
    grants: ['dash'],
    boss: { kind: 'sergeant', name: 'سرگروهبانِ بزرگ', hp: 180 },
    ground: 'night', ambient: 'fireflies',
    decor: [...D('lamp', [220, 640, 1030]), ...D('barrel', [60, 780]), ...D('crates', [1150])],
  },
];

export const persian = (value: number | string) => String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
/** A sincere line (friends mean it last). */
export const isHeart = (text: string) => text.startsWith('♥');
export const stripHeart = (text: string) => text.replace(/^♥\s*/, '');
