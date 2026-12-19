/* =========================================================================
   The story, told as short silent-film scenes: intertitle cards between
   animated shots, played by the same engine (and the same rubber-hose cast).
   ========================================================================= */

export type ActorKind = 'hero' | 'mother' | 'friend' | 'friend2' | 'friend3' | 'shop' | 'elder' | 'barber' | 'clerk' | 'sergeant' | 'officer' | 'cook';
export type Anim = 'idle' | 'walk' | 'talk' | 'laugh' | 'cheer' | 'shock' | 'sit';
export type PropKind = 'envelope' | 'bus' | 'chair' | 'cake' | 'banner' | 'clippers' | 'mirror' | 'suitcase' | 'uniform' | 'tray';

export interface Actor {
  k: ActorKind; x: number; face?: 1 | -1; s?: number; anim?: Anim; /** what to do after `stopAt` seconds */ then?: Anim;
  head?: 'before' | 'after' | 'swap'; outfit?: 'civil' | 'army'; vx?: number; stopAt?: number; y?: number; reach?: number;
}
export interface Prop { k: PropKind; x: number; y?: number; s?: number; text?: string; front?: boolean; vx?: number; head?: 'before' | 'after'; open?: boolean }
export interface Sub { who: string; text: string; heart?: boolean; by?: number }
export interface Shot {
  dur: number; card?: string[]; bg?: string; floor?: string; sub?: Sub; actors?: Actor[]; props?: Prop[];
  fx?: ('hair' | 'confetti')[]; sfx?: string; music?: string; pan?: number; shake?: number; flash?: boolean; tint?: string; swapAt?: number;
}
export interface Scene { id: string; title: string; theme: string; shots: Shot[] }

const HERO = (o: Partial<Actor> = {}): Actor => ({ k: 'hero', x: 0, anim: 'idle', head: 'before', outfit: 'civil', ...o });

export const SCENES: Record<string, Scene> = {
  /* ---------------- پیش‌درآمد ---------------- */
  prologue: {
    id: 'prologue', title: 'پیش‌درآمد: نامه', theme: 'prologue',
    shots: [
      { dur: 6.5, card: ['سال ۱۴۰۴...', 'یک محلهٔ آفتابی، یک رفیق خوش‌حال،', 'و یک نامهٔ پُست‌شده با مُهر قرمز.'], sfx: 'card' },
      { dur: 5, bg: 'street', floor: 'pavement', actors: [HERO({ x: -70, anim: 'talk' })], props: [{ k: 'envelope', x: 70, y: -125, s: 1 }], sub: { who: 'رفیق ما', text: 'این چیه؟ جریمهٔ رانندگی؟ من که پیاده‌م...', by: 0 } },
      { dur: 4.4, bg: 'street', floor: 'pavement', actors: [HERO({ x: -70, anim: 'shock' })], props: [{ k: 'envelope', x: 70, y: -125, s: 1, open: true }], sub: { who: 'رفیق ما', text: 'برگهٔ... اعزام به خدمت؟!', by: 0 }, shake: 7, flash: true, sfx: 'shock' },
      {
        dur: 5.6, bg: 'street', floor: 'pavement',
        actors: [HERO({ x: -150, anim: 'idle' }), { k: 'friend', x: 440, face: -1, anim: 'walk', then: 'laugh', vx: -110, stopAt: 2.7 }, { k: 'friend2', x: 560, face: -1, anim: 'walk', then: 'laugh', vx: -118, stopAt: 2.8 }, { k: 'friend3', x: 680, face: -1, anim: 'walk', then: 'laugh', vx: -126, stopAt: 2.9 }],
        sub: { who: 'رضا', text: 'ایول! بالاخره قراره آدم شی!', by: 1 },
      },
      { dur: 5.4, bg: 'street', floor: 'pavement', actors: [HERO({ x: -150 }), { k: 'friend', x: 143, face: -1, anim: 'laugh' }, { k: 'friend2', x: 243, face: -1, anim: 'talk' }, { k: 'friend3', x: 343, face: -1, anim: 'laugh' }], sub: { who: 'سجاد', text: 'دهنت سرویس می‌شه ها! گروهبانا رحم ندارن!', by: 2 } },
      { dur: 5, bg: 'street', floor: 'pavement', actors: [HERO({ x: -150 }), { k: 'friend', x: 143, face: -1, anim: 'idle' }, { k: 'friend2', x: 243, face: -1, anim: 'idle' }, { k: 'friend3', x: 343, face: -1, anim: 'talk' }], sub: { who: 'پوریا', text: '...دو سال کمه، نه؟', heart: true, by: 3 }, tint: 'rgba(30,30,70,.12)' },
      { dur: 3.8, bg: 'street', floor: 'pavement', actors: [HERO({ x: -150, anim: 'talk' }), { k: 'friend', x: 143, face: -1 }, { k: 'friend2', x: 243, face: -1 }, { k: 'friend3', x: 343, face: -1 }], sub: { who: 'رفیق ما', text: 'آره... کمه.', by: 0 } },
      { dur: 5.5, card: ['شش مرحله تا اعزام.', 'هر کس یک جور خداحافظی می‌کند.'] },
    ],
  },

  /* ---------------- مهمانی خداحافظی (بعد از بام‌ها) ---------------- */
  party: {
    id: 'party', title: 'مهمانی خداحافظی', theme: 'party',
    shots: [
      { dur: 5.5, card: ['شب آخر.', 'بام خونهٔ رضا؛ یک کیک، یک قوری، و چهار رفیق.'], sfx: 'card' },
      {
        dur: 5.2, bg: 'rooftops', floor: 'tar', props: [{ k: 'cake', x: 10 }],
        actors: [HERO({ x: -130, face: 1 }), { k: 'friend', x: 150, face: -1, anim: 'talk' }, { k: 'friend2', x: 250, face: -1, anim: 'laugh' }, { k: 'friend3', x: -250, face: 1, anim: 'laugh' }],
        sub: { who: 'رضا', text: 'بخور بخور! تو پادگان فقط «خیار» می‌دن، شنیدم.', by: 1 }, sfx: 'cheer',
      },
      {
        dur: 5.4, bg: 'rooftops', floor: 'tar', props: [{ k: 'cake', x: 10 }],
        actors: [HERO({ x: -130, face: 1 }), { k: 'friend', x: 150, face: -1, anim: 'laugh' }, { k: 'friend2', x: 250, face: -1, anim: 'talk' }, { k: 'friend3', x: -250, face: 1, anim: 'laugh' }],
        sub: { who: 'سجاد', text: 'لباس سربازی بهت می‌آد! فقط یه سایزِ بزرگ می‌دن که ببینن گم‌شدی یا نه.', by: 2 },
      },
      {
        dur: 5.4, bg: 'rooftops', floor: 'tar', props: [{ k: 'cake', x: 10 }],
        actors: [HERO({ x: -130, face: 1, anim: 'shock' }), { k: 'friend', x: 150, face: -1, anim: 'laugh' }, { k: 'friend2', x: 250, face: -1, anim: 'laugh' }, { k: 'friend3', x: -250, face: 1, anim: 'talk' }],
        sub: { who: 'پوریا', text: 'موهات رو چی کار می‌کنی؟ سلمانی پادگان فقط یه ماشین داره: نمره‌صفر!', by: 3 },
      },
      {
        dur: 5.2, bg: 'rooftops', floor: 'tar', props: [{ k: 'cake', x: 10 }], fx: ['confetti'],
        actors: [HERO({ x: -130, face: 1 }), { k: 'friend', x: 150, face: -1, anim: 'cheer' }, { k: 'friend2', x: 250, face: -1, anim: 'cheer' }, { k: 'friend3', x: -250, face: 1, anim: 'cheer' }],
        sub: { who: 'رضا', text: 'و دهنت... آخ‌آخ... سرویس می‌شه، مطمئن باش!', by: 1 }, sfx: 'cheer',
      },
      {
        dur: 6, bg: 'rooftops', floor: 'tar', props: [{ k: 'cake', x: 10 }], tint: 'rgba(20,20,70,.22)',
        actors: [HERO({ x: -130, face: 1 }), { k: 'friend', x: 150, face: -1, anim: 'talk' }, { k: 'friend2', x: 250, face: -1 }, { k: 'friend3', x: -250, face: 1 }],
        sub: { who: 'رضا', text: '...ولی بدون ما؟ قول بده زنگ بزنی.', heart: true, by: 1 },
      },
      { dur: 3.6, bg: 'rooftops', floor: 'tar', props: [{ k: 'cake', x: 10 }], tint: 'rgba(20,20,70,.22)', actors: [HERO({ x: -130, face: 1, anim: 'talk' }), { k: 'friend', x: 150, face: -1 }, { k: 'friend2', x: 250, face: -1 }, { k: 'friend3', x: -250, face: 1 }], sub: { who: 'رفیق ما', text: 'قول.', by: 0 } },
      { dur: 6.2, card: ['ته دلشون نگران بودن.', 'فقط بلد نبودن بگن.'] },
    ],
  },

  /* ---------------- اعزام، سلمانی و لباس (بعد از کارمند) ---------------- */
  chapter: {
    id: 'chapter', title: 'اعزام و سلمانی', theme: 'chapter',
    shots: [
      { dur: 5, card: ['صبح روز اعزام.', 'مُهر آخر خورد؛ اتوبوس منتظر است.'], sfx: 'card' },
      {
        dur: 7, bg: 'day', floor: 'sand', pan: 70, sfx: 'bus',
        props: [{ k: 'bus', x: -430, vx: 125, head: 'before' }],
        actors: [{ k: 'friend', x: -640, anim: 'walk', vx: 138 }, { k: 'friend2', x: -720, anim: 'walk', vx: 134 }, { k: 'friend3', x: -800, anim: 'walk', vx: 130 }, { k: 'mother', x: 270, face: -1, anim: 'cheer' }],
        sub: { who: 'مامان', text: 'پسرم! ساکت رو یادت نره! ...هر روز یه خبر بده.', heart: true, by: 3 },
      },
      { dur: 4.6, bg: 'day', floor: 'sand', actors: [{ k: 'friend', x: -170, face: 1, anim: 'cheer' }, { k: 'friend2', x: -60, face: 1, anim: 'cheer' }, { k: 'friend3', x: 50, face: 1, anim: 'cheer' }, { k: 'mother', x: 240, face: 1, anim: 'cheer' }], sub: { who: 'رضا', text: '(داد می‌زنه) زنگ بزن! حتماً زنگ بزن!', heart: true, by: 0 } },
      { dur: 6, card: ['پادگان آموزشی.', 'ساعت پنج صبح.', 'روز اول؛ شلوغ‌ترین سلمانیِ دنیا.'], sfx: 'card' },
      {
        dur: 5, bg: 'barber', floor: 'barber', props: [{ k: 'chair', x: 0 }],
        actors: [HERO({ x: 0, anim: 'sit', y: -12, face: 1, head: 'before' }), { k: 'barber', x: -105, face: 1, anim: 'idle' }, { k: 'sergeant', x: 270, face: -1, anim: 'talk' }],
        sub: { who: 'گروهبان', text: 'سلمانی! نمره‌صفر! یه تار موی اضافه هم نمونه!', by: 2 },
      },
      {
        dur: 3.8, bg: 'barber', floor: 'barber', props: [{ k: 'chair', x: 0 }],
        actors: [HERO({ x: 0, anim: 'sit', y: -12, face: 1 }), { k: 'barber', x: -105, face: 1, anim: 'talk' }, { k: 'sergeant', x: 270, face: -1, anim: 'idle' }],
        sub: { who: 'سلمانی', text: 'بشین، کوتاه می‌شه... خیلی کوتاه.', by: 1 },
      },
      {
        dur: 5.4, bg: 'barber', floor: 'barber', props: [{ k: 'chair', x: 0 }, { k: 'clippers', x: 18, y: -150, front: true }], fx: ['hair'], swapAt: 0.78, sfx: 'clippers', shake: 2,
        actors: [HERO({ x: 0, anim: 'sit', y: -12, face: 1, head: 'swap' }), { k: 'barber', x: -105, face: 1, anim: 'talk', reach: 110 }, { k: 'sergeant', x: 270, face: -1, anim: 'idle' }],
        sub: { who: 'صدای رضا توی ذهنش', text: 'خداحافظ موهای باحال! ه‌ه‌ه...', by: -1 },
      },
      {
        dur: 4.4, bg: 'barber', floor: 'barber', props: [{ k: 'chair', x: 0 }], tint: 'rgba(40,30,20,.12)',
        actors: [HERO({ x: 0, anim: 'sit', y: -12, face: 1, head: 'after' }), { k: 'barber', x: -105, face: 1, anim: 'idle' }, { k: 'sergeant', x: 270, face: -1, anim: 'idle' }],
        sub: { who: 'صدای مامان توی ذهنش', text: 'هر جا باشی، تو همون پسرمی... حتی بی‌مو.', heart: true, by: -1 },
      },
      {
        dur: 5, bg: 'barber', floor: 'barber', props: [{ k: 'mirror', x: 150, y: -165, head: 'after' }],
        actors: [HERO({ x: -40, anim: 'talk', face: 1, head: 'after' }), { k: 'barber', x: -190, face: 1, anim: 'idle' }, { k: 'sergeant', x: 270, face: -1 }],
        sub: { who: 'رفیق ما', text: '...این کیه؟ من این رو می‌شناسم؟', by: 0 },
      },
      { dur: 3.6, bg: 'barber', floor: 'barber', props: [{ k: 'mirror', x: 150, y: -165, head: 'after' }], actors: [HERO({ x: -40, head: 'after' }), { k: 'barber', x: -190, face: 1, anim: 'talk' }, { k: 'sergeant', x: 270, face: -1 }], sub: { who: 'سلمانی', text: 'پسر خوبی هستی. بعدی!', by: 1 } },
      {
        dur: 4.6, bg: 'barracks', floor: 'wood', props: [{ k: 'uniform', x: -20, y: 0 }],
        actors: [{ k: 'sergeant', x: -170, face: 1, anim: 'talk' }, HERO({ x: 110, face: -1, outfit: 'army', head: 'after', anim: 'shock' })],
        sub: { who: 'گروهبان', text: 'این سایز مناسبته.', by: 0 },
      },
      { dur: 4.6, bg: 'barracks', floor: 'wood', props: [{ k: 'uniform', x: -20, y: 0 }], actors: [{ k: 'sergeant', x: -170, face: 1 }, HERO({ x: 110, face: -1, outfit: 'army', head: 'after', anim: 'talk' })], sub: { who: 'رفیق ما', text: 'بابا... این چهارساله‌ست!', by: 1 } },
      { dur: 3.8, bg: 'barracks', floor: 'wood', props: [{ k: 'uniform', x: -20, y: 0 }], actors: [{ k: 'sergeant', x: -170, face: 1, anim: 'talk' }, HERO({ x: 110, face: -1, outfit: 'army', head: 'after' })], sub: { who: 'گروهبان', text: 'بزرگ می‌شی.', by: 0 } },
      { dur: 5.4, card: ['فصل دوم', 'در خدمت'], flash: true, sfx: 'card' },
    ],
  },

  /* ---------------- پایان ---------------- */
  ending: {
    id: 'ending', title: 'پایان: مرخصی', theme: 'ending',
    shots: [
      { dur: 5.6, card: ['روز مرخصی.', 'سرگروهبان خوابید... و مُهر مرخصی خورد.'], sfx: 'card' },
      {
        dur: 6.4, bg: 'dusk', floor: 'road', pan: 0, props: [{ k: 'banner', x: 215, y: -95, text: 'خوش برگشتی قهرمان!' }],
        actors: [HERO({ x: -470, outfit: 'army', head: 'after', anim: 'walk', vx: 112, stopAt: 4 }), { k: 'friend', x: 110, face: -1, anim: 'cheer' }, { k: 'friend2', x: 215, face: -1, anim: 'cheer' }, { k: 'friend3', x: 320, face: -1, anim: 'cheer' }],
        fx: ['confetti'], sfx: 'cheer',
      },
      { dur: 4, bg: 'dusk', floor: 'road', props: [{ k: 'banner', x: 215, y: -95, text: 'خوش برگشتی قهرمان!' }], actors: [HERO({ x: -30, outfit: 'army', head: 'after', face: 1 }), { k: 'friend', x: 110, face: -1, anim: 'talk' }, { k: 'friend2', x: 215, face: -1, anim: 'laugh' }, { k: 'friend3', x: 320, face: -1, anim: 'laugh' }], sub: { who: 'رضا', text: 'پسر! لاغر شدی!', by: 1 } },
      { dur: 4.4, bg: 'dusk', floor: 'road', props: [{ k: 'banner', x: 215, y: -95, text: 'خوش برگشتی قهرمان!' }], actors: [HERO({ x: -30, outfit: 'army', head: 'after', face: 1 }), { k: 'friend', x: 110, face: -1, anim: 'laugh' }, { k: 'friend2', x: 215, face: -1, anim: 'talk' }, { k: 'friend3', x: 320, face: -1, anim: 'laugh' }], sub: { who: 'سجاد', text: 'سرویس شد؟! بگو ببینم چی کشیدی؟!', by: 2 } },
      { dur: 5.2, bg: 'dusk', floor: 'road', props: [{ k: 'banner', x: 215, y: -95, text: 'خوش برگشتی قهرمان!' }], actors: [HERO({ x: -30, outfit: 'army', head: 'after', face: 1, anim: 'talk' }), { k: 'friend', x: 110, face: -1 }, { k: 'friend2', x: 215, face: -1 }, { k: 'friend3', x: 320, face: -1 }], sub: { who: 'رفیق ما', text: 'دهنم سرویس شد... ولی با رفیقایی مثل شما، می‌ارزید.', by: 0 } },
      { dur: 5.6, bg: 'dusk', floor: 'road', tint: 'rgba(255,170,90,.12)', props: [{ k: 'banner', x: 215, y: -95, text: 'خوش برگشتی قهرمان!' }], actors: [HERO({ x: -30, outfit: 'army', head: 'after', face: 1 }), { k: 'friend', x: 110, face: -1 }, { k: 'friend2', x: 215, face: -1 }, { k: 'friend3', x: 320, face: -1, anim: 'talk' }], sub: { who: 'پوریا', text: 'ما هر شب منتظر بودیم زنگ بزنی... خوش برگشتی، رفیق.', heart: true, by: 3 } },
      {
        dur: 6, bg: 'dusk', floor: 'road', fx: ['confetti'], props: [{ k: 'banner', x: 215, y: -95, text: 'خوش برگشتی قهرمان!' }, { k: 'tray', x: 70, y: -62, front: true }],
        actors: [HERO({ x: 0, outfit: 'army', head: 'after', face: 1, anim: 'cheer' }), { k: 'friend', x: 70, face: -1, anim: 'cheer' }, { k: 'friend2', x: -70, face: 1, anim: 'cheer' }, { k: 'friend3', x: 135, face: -1, anim: 'cheer' }, { k: 'mother', x: 230, face: -1, anim: 'talk' }],
        sub: { who: 'مامان', text: 'بیا چایی بخور... داغه.', heart: true, by: 4 }, sfx: 'cheer',
      },
      { dur: 8, card: ['و این‌طور شد که...', 'دو سال سخت، با رفیق‌هایی که فقط ظاهراً مسخره می‌کردن،', 'تموم شد.'] },
      { dur: 7.5, card: ['سرباز صفر', 'ساخته‌شده برای رفیقی که توی خدمته ♥', 'پایان'] },
    ],
  },
};
