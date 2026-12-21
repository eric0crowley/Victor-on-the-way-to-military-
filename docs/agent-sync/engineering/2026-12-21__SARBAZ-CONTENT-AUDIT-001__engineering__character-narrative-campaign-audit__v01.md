---
schema_version: "1.0.0"
document_id: "DOC-CONTENT-AUDIT-001"
task_id: "SARBAZ-CONTENT-AUDIT-001"
category: "engineering"
version_id: "v01"
original_title: "SARBAZ-CONTENT-AUDIT-001 — Complete Character, Narrative & Campaign Audit"
original_filename: "SARBAZ-CONTENT-AUDIT-001-complete-character-narrative-campaign-audit.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/SARBAZ-CONTENT-AUDIT-001-complete-character-narrative-campaign-audit.md"
source_revision: "1"
source_created_at: "2026-12-21T19:29:36.721Z"
source_modified_at: "2026-12-21T19:29:36.721Z"
mirrored_at: "2026-12-21T19:30:10Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "81da819a70d38f26214016be3d3e707cb0f54e0cca3aaac428be7f5404f9ddbb"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (35446 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "CEO-CHAT-2026-12-21-CONTENT-AUDIT-001-AUTHORIZED"
provenance_note: "Read-only Lead Narrative Designer & Character Director audit anchored on game code commit 90e38251c5cc8539a78c01f191f8753c38be5406 (docs HEAD fe71b0ca79221cac555181a82627e64777865fdd). Zero source code, dialogue, asset, level, PR #1, or release modifications."
---

# SARBAZ-CONTENT-AUDIT-001 — Complete Character, Narrative & Campaign Audit

- **Task ID:** `SARBAZ-CONTENT-AUDIT-001`
- **Role:** Lead Narrative Designer & Character Director — Sarbaz Sefr
- **Audit Type:** **Read-only source audit** (no code, dialogue, asset, level, PR #1, or release modifications)
- **Date (UTC):** `2026-12-21`
- **Repository:** `eric0crowley/Victor-on-the-way-to-military-` (PUBLIC)
- **Audited Branch / HEAD:** `arena/215414f8-victor-on-the-way-to-military` (PR #1 `OPEN`, unmerged)
  - Game code HEAD: `90e38251c5cc8539a78c01f191f8753c38be5406` (`SARBAZ-DEV-001`)
  - Latest docs HEAD before audit: `fe71b0ca79221cac555181a82627e64777865fdd` (`SYNC-RUN-20261221-02`)
- **Primary Sources Verified:** `src/game/{levels,story,cutscene,characterManifest,engine,engineOverlays,engineSceneDraw,art,art2,art3,progress,audio}.ts`, `src/App.tsx`, `public/game-brief.txt`, all `public/images/characters/*.webp`, and `git show db86377`.

> **Evidence convention:** Facts below cite exact files/lines and inspected sprites. Personality interpretations not explicitly written in dialogue are marked *(inferred)*.

---

## 1. Complete Cast Registry

All 11 illustrated human characters, Hero (`civil` + `army`), 2 off-screen voice/label-only roles, and 3 animal types (+ `storm` chaser). **All 51 files in `public/images/` are referenced in `src/`.**

| ID | Canonical Role | Current Labels in `src/` | Visual Identity & Available Assets (verified on sprites) | Personality *(inferred marked)* | Relationship w/ Victor | Existing Lines / Attributions | Consistency & Gaps |
|---|---|---|---|---|---|---|---|
| `hero` | Protagonist (player avatar / friend) | **`ویکتور`** in `story.ts` (12 hits) & `App.tsx:579`; default **`رفیق`** in `engine.ts:106` (`friendName`) | Ch.1: `hero-civil-sheet.webp` (8f, hoodie/jeans/backpack) + `head-smile.png`. Ch.2: `hero-army-sheet.webp` (8f, camo uniform) + `head-buzz.png`. Custom face upload supported (`App.tsx:218`). | Good-natured, slightly bewildered straight-man; loyal (`"قول."`, `"می‌ارزید."`). | Self. | `story.ts`: `prologue` (3 lines), `party` (1), `chapter` (2), `ending` (1). `engine.ts:334` generic E-press line. | **Mismatch:** `story.ts` hardcodes `'ویکتور'` even if player renames hero in `نام و چهره`; `engine.ts:332` defaults `friendName` to `'رفیق'`. Never explains why he fights with pillows (`S07–S14`) or stamps (`S06`). |
| `mother` | Victor's mother | **`مامان`** (14 hits) | `mother-illustrated-sprite.webp` + `mother-walk-sheet.webp` (`facing: 1`). Navy floral headscarf, dusty-rose coat, raised hand, **lace-up brown leather shoes (NO slipper)**. | Warm, anxious caretaker; expresses love via food, packing, prayer, scolding. | Mother. Most emotionally grounded bond. | S01 NPC (3 lines, incl. `♥`), S04 `intro` + chase catch (`engine.ts:424`), S10 `letter`, `chapter` shot 1 (`♥`) + shot 7 inner-voice (`♥`), `ending` shot 6 (`♥`), Menu Ch.1 speech (`engine.ts:1032`). | **Visual contradiction:** S04 subtitle claims `"دمپایی‌به‌دست"` (holding a slipper), but sprite wears lace-up shoes and holds nothing. S01→S10→`ending` tea/bag callbacks work **very well**. |
| `friend` | Friend 1 (brief candidate: **`رضا`**) | **`رفیق`** (`levels.ts:116`, `story.ts:34,50,138`) | `friend-one-illustrated-sprite.webp` + `friend-one-walk-sheet.webp`. Slim young man, swept dark hair, **rust-orange jacket**, crossbody satchel, blue jeans, white high-tops, **holding folded paper/note**. | *(Inferred)* Energetic initiator / teasing leader who breaks the ice first, then turns protective. | Best friend group core. | S01 NPC (3 lines), `prologue` shot 3, `party` shots 1, 4, 5 (`♥`), `chapter` shot 2 (`♥`), `ending` shot 2. | **CRITICAL LABEL COLLISION:** Brief (`public/game-brief.txt:8`) names **`رضا، سجاد، پوریا`**, yet `src/` has **0** hits for all three names and **51** generic `'رفیق'` labels. |
| `friend2` | Friend 2 (brief candidate: **`سجاد`**) | **`رفیق`** (`levels.ts:117`, `story.ts:35,51,139`) | `friend-two-illustrated-sprite.webp` + `friend-two-walk-sheet.webp`. Curly dark hair, **round wire-frame glasses**, light stubble, **olive-green knit sweater** over collared shirt, brown trousers, **holding Persian tea glass (`استکان`)**. | *(Inferred)* Calm, observant, dry-witted bookish friend; makes wry practical jokes, always available late at night (`"من بیدارم. هر ساعتی."`). | Best friend group core. | S01 NPC (3 lines), `prologue` shot 4, `party` shot 2, `ending` shot 3. | Shares `'رفیق'` label; **zero** speaking lines in `chapter`; never gets a solo `♥` line in any cutscene (only S01 NPC). |
| `friend3` | Friend 3 (brief candidate: **`پوریا`**) | **`رفیق`** (`levels.ts:119`, `story.ts:36,52,141`) | `friend-three-illustrated-sprite.webp` + `friend-three-walk-sheet.webp`. Stockier, cheerful grin, **mustard-yellow beanie**, denim jacket over striped shirt, **holding baklava/pastry**. | *(Inferred)* Warm, hearty, food-loving optimist; masks nostalgia behind bravado (`"بیست‌تا برو"`), delivers the softest quiet lines (`"...دو سال کمه، نه؟"`, `"ما هر شب منتظر بودیم"`). | Best friend group core. | S01 NPC (3 lines), `prologue` shot 5 (`♥`), `party` shot 3, `ending` shot 5 (`♥`). | Shares `'رفیق'` label; sprite's sweet/baklava visual personality is never referenced in his dialogue! |
| `shop` | Neighborhood shopkeeper | **`مغازه‌دار`** (4 hits) | `shopkeeper-illustrated-sprite.webp` (**no walk sheet**, `walkFrames: 0`). Rust headwrap/turban, ochre shirt, blue apron, sandals, **holding brown paper bag**. | Generous elder-neighbor, dryly reminds Victor of his tab (`"نسیه‌هات همه ثبته!"`). | Neighborhood fixture. | S01 NPC (3 lines, incl. `♥`: `"برگشتی، اولین چای مهمون منه."`). | **Unpaid promise:** never appears in `ending` or any letter, leaving his tea promise unresolved. Distinct from offscreen `غرفه‌دار` (S03). |
| `elder` | Neighborhood veteran/elder | **`حاجی`** (4 hits) | `elder-illustrated-sprite.webp` (**no walk sheet**). White hair & neatly trimmed beard, brown cardigan, cream shirt, **wooden cane**. | Calm, laconic mentor who survived old-school conscription (`"به همه بله قربان بگو"`). | Community elder/mentor. | S01 NPC (3 lines, incl. `♥`: `"ما همین‌جاییم."`). | **Disappears completely** after S01 — no letter in Ch.2, no appearance in `ending`. High untapped callback value. |
| `barber` | Barracks barber | **`سلمانی`** (7 hits) | `barber-illustrated-sprite.webp` (**no walk sheet**). Slicked-back hair, neat mustache, cream barber smock, **holding comb & scissors (NOT electric clippers)**. | Matter-of-fact, mildly sympathetic (`"پسر خوبی هستی. بعدی!"`). | Brief rite-of-passage figure. | `chapter` shots 5 & 9 (`2` lines; visible in 6 shots). | **0 gameplay appearances**, **0 walk sheet**; sprite shows comb & scissors while cutscene animates floating blue `clippers` prop (`art3.ts:52`). |
| `clerk` | Conscription office clerk (patrol + Ch.1 boss) | **`کارمند`** (8 hits), boss **`کارمند بی‌حوصله`** | `clerk-illustrated-sprite.webp` + `clerk-walk-sheet.webp` (`drawFolk`). Tall, tired, glasses, mustache, cream shirt, **hugging thick brown folder**. | Bureaucratic, weary, comically contradictory (`"ناقصه. نه، کامله. نه، ناقصه!"`). | Ch.1 bureaucratic antagonist (S02 & S06). | S02 `intro`, S06 `intro` & `ending`, stomp bark (`engine.ts:628`). | **Missing callback:** identical sprite used for S02 patrols and S06 boss (`1.9×`), yet S06 never acknowledges S02's already-stamped dispatch paper. Rendered via `drawFolk`, not `drawPerson` (`engineOverlays.ts:138`). |
| `cook` / `chef` | Barracks kitchen boss | **`آشپز`** (6 hits), boss **`آشپزِ بزرگ`** | `cook-illustrated-sprite.webp` + `cook-walk-sheet.webp` (`drawPerson`). Barrel-chested, puffy white toque, dark apron, thick salt-and-pepper mustache/beard, **wooden ladle (`ملاقه`)**. | Gruffly proud mystery-menu cook (`"هر چی ته دیگ مونده!"`). | Ch.2 comedic mid-boss (S09). | S09 `intro` & `ending`, **unreachable** patrol stomp bark (`engine.ts:627`). | **Unused patrol setup:** `cook-walk-sheet.webp`, `ENEMY_HP.cook: 3`, `SIGHT.cook: 220`, and stomp bark exist, yet `cook` has **0 patrol placements** in `levels.ts`. Also rewards `چای` despite soup/pot battle. |
| `officer` | Barracks officer / inspector | **`افسر`** (2 hits) | `officer-illustrated-sprite.webp` + `officer-walk-sheet.webp`. Tall, sharp-jawed, stubble, olive uniform w/ **2 gold shoulder bars**, boots, **clipboard**. | *(Inferred)* Strict, deadpan, by-the-book (`"این خارج از آیین‌نامه‌ست!"`, S11 warehouse joke). | Generic patrol authority (S07, S08, S11, S13). | S11 `intro`, stomp bark (`engine.ts:626`). | **Underdeveloped & visually clashing:** looks more heroic/serious than `sergeant`, shares olive palette + clipboard silhouette with `sergeant`, **0 cutscene appearances**, **0 named role**, **0 boss role**. |
| `sergeant` | Drill sergeant (patrol + cutscene + final boss) | **`گروهبان`** (24 hits), boss **`سرگروهبانِ بزرگ`** (5 hits) | `sergeant-illustrated-sprite.webp` + `sergeant-walk-sheet.webp`. Stockier, curved black mustache, olive cap, **3 chevrons**, radio, pouches, **clipboard**, pointing finger. | Barking, absurdly strict, secretly sleepy (`"تا خوابش ببره!"`). | Primary recurring military foil (`chapter`, S07, S08, S10, S12, S13, S14). | `chapter` shots 4, 10, 12; S07/S08/S10/S12/S14 `intro`; S14 `ending`; Menu Ch.2 speech; `engine.ts:334,409,629,652`. | **Zero boss visual distinction** vs patrols other than `1.8×` scale. **Missing prop/attack:** S14 subtitle promises `"دمپایی، پوتین و سوت!"`, yet **no slipper (`دمپایی`) attack** or whistle prop exists on sprite. |
| *(offscreen)* `هم‌خدمتی` | Fellow soldier / bunkmate | **`هم‌خدمتی`** (2 hits) | **NO sprite, NO `NpcKind`/`ActorKind`, NO manifest entry.** | Supportive barracks peer. | Peer during night watch & hints. | S13 `intro` (`levels.ts:292`), generic E-press line (`engine.ts:334`). | **Ghost character:** speaks twice with zero visual presence — **biggest missed conscription cast opportunity** (bunkmate!). |
| *(offscreen)* `غرفه‌دار` | Bazaar stallkeeper | **`غرفه‌دار`** (1 hit) | **NO sprite, NO `NpcKind`.** | Brisk market vendor. | One-line hint giver in S03. | S03 `intro` (`levels.ts:144`). | Unclear whether distinct from `shop` (`مغازه‌دار`) or a new bazaar character. |
| `cat` | Alley/barracks cat | **`پیشی`** (1 hit), **`گربه`** (2 hits) | `cat-illustrated-sprite.webp` (no walk sheet). Orange tabby. | Playful nuisance. | Ambient hazard (damages Victor even in S01 farewell alley!). | Stomp bark (`engine.ts:622`). | Tone friction: cute tabby hurts Victor on contact in peaceful S01 (`npc` mode). |
| `goat` | Mountain/desert goat | **`بز`** (31 hits, incl. regex substrings — **3** patrol placements) | `goat-illustrated-sprite.webp` (no walk sheet). | Stubborn road-blocker. | Terrain nuisance (S10, S12, S13). | Stomp bark (`engine.ts:623`). | Appears in **night guard duty (`S13`)** without gag/explanation. |
| `rat` | Urban/barracks rat | **`موش`** (6 hits) | `rat-illustrated-sprite.webp` (no walk sheet). | Hungry scavenger. | Primary small enemy (**12** patrol placements!). | Stomp bark (`engine.ts:624`). | Most frequent enemy in game (`12` spawns), zero narrative integration or comedic payoff (e.g., canteen/kitchen has **0** rats!). |
| `storm` | Dust storm wall (non-character chaser) | **`طوفان`** (`levels.ts:276`) | Procedural Canvas wall (`drawStorm` in `art2.ts`). | Force of nature. | Chaser hazard in S12. | Catch message (`engine.ts:424`). | Clean visually; no character issues. |

*(Note: `friend-group` collective letter author **`همهٔ رفقا`** appears once on S14's letter, `levels.ts:310`.)*

---

## 2. Character-by-Stage & Cutscene Appearance Matrix

Legend: **N**=NPC · **P**=Patrol · **B**=Boss · **C**=Chaser · **V**=Cutscene Visual · **L**=Letter Author · **O**=Offscreen Intro/Hint Only · **M**=Menu Ch. Speech

| Character | Pr | S01 | S02 | S03 | S04 | S05 | Pa | S06 | Ch | S07 | S08 | S09 | S10 | S11 | S12 | S13 | S14 | En |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| Victor (`hero`) | V | play | play | play | play | play | V | play | V | play | play | play | play | play | play | play | play | V |
| `mother` | · | N | · | · | C/O | · | · | · | V | · | · | · | L | · | · | · | · | V |
| `friend` (`رضا`?) | V | N | · | · | · | O | V | · | V | L* | L* | L* | · | L* | L* | L* | L** | V |
| `friend2` (`سجاد`?) | V | N | · | · | · | · | V | · | V | L* | L* | L* | · | L* | L* | L* | L** | V |
| `friend3` (`پوریا`?) | V | N | · | · | · | · | V | · | V | L* | L* | L* | · | L* | L* | L* | L** | V |
| `shop` (`مغازه‌دار`) | · | N | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `elder` (`حاجی`) | · | N | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `barber` (`سلمانی`) | · | · | · | · | · | · | · | · | V | · | · | · | · | · | · | · | · | · |
| `clerk` (`کارمند`) | · | · | P×3/O | · | · | · | · | B | · | · | · | · | · | · | · | · | · | · |
| `cook` (`آشپز`) | · | · | · | · | · | · | · | · | · | · | · | B | · | · | · | · | · | · |
| `officer` (`افسر`) | · | · | · | · | · | · | · | · | · | P | P | · | · | P/O | · | P | · | · |
| `sergeant` (`گروهبان`) | · | · | · | · | · | · | · | · | V | P/O | P/O | · | O | · | O | P×2 | B | · |
| `هم‌خدمتی` (no sprite) | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | O | · | · |
| `غرفه‌دار` (no sprite) | · | · | · | O | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `cat` | · | P×2 | · | P | P | · | · | · | · | P | · | · | · | · | · | P | · | · |
| `goat` | · | · | · | · | · | · | · | · | · | · | · | · | P | · | P | P | · | · |
| `rat` | · | · | P | P×2 | P | · | · | · | · | P | P×2 | · | · | P×2 | P | P×2 | · | · |

`Pr`=`prologue` · `Pa`=`party` · `Ch`=`chapter` · `En`=`ending` · `L*`=attributed generically to `'رفیق'` (unassigned!) · `L**`=`'همهٔ رفقا'`. Menu idle screen (`engine.ts:1032-1033`): Ch.1 shows `mother` + `cat`; Ch.2 shows `sergeant` + `cat`.

---

## 3. Character Consistency Findings

- **Indistinguishable voices (HIGH):** All three friends share `'رفیق'` AND swap the same repeated catchphrase (`«دهنت سرویس می‌شه»` appears in S01 `friend`, S01 `friend2`, `prologue` `friend2`, `party` `friend`, S07 letter, S13 letter, S14 letter, and `ending` Victor — **8+ times**). Without distinct names (`رضا`/`سجاد`/`پوریا`) and verbal habits, players cannot tell who is talking or who wrote which Ch.2 letter.
- **No distinct personality arc:** `officer` has no name, cutscene beat, or clear contrast with `sergeant`; `barber` delivers 2 functional lines and disappears; `friend2` never gets a personal emotional beat after S01.
- **Role/visual contradictions:**
  - `mother` (`S04`): `"دمپایی‌به‌دست"` vs lace-up brown leather shoes (`mother-illustrated-sprite.webp`).
  - `barber` (`chapter`): comb & scissors sprite vs floating electric `clippers` (`art3.ts:52`).
  - `sergeant` (`S14`): `"دمپایی، پوتین و سوت!"` vs zero slipper attacks (`engine.ts:805,834-840`).
  - `officer` vs `sergeant`: shared olive uniform + clipboard silhouette; `officer` reads as calm/heroic while acting as a generic stomp/shoot patrol enemy.
- **Unexplained disappearances:** `shop` (`مغازه‌دار`, tea promise in S01) and `elder` (`حاجی`, `"ما همین‌جاییم"`) vanish completely after Stage 1. Neither writes a letter nor appears in `ending`.
- **Strong existing callbacks (keep!):**
  - Mom's `"بشین یه چایی بخور"` (S01) → `"بیا چایی بخور... داغه"` (`ending` shot 6).
  - Mom's packing `"توی ساک"` (S01) → `"ساکت رو یادت نره"` (`chapter` shot 1) → `"شیرینی ته ساکت رو دیدی؟"` (S10 letter).
  - Friends' `"ماشین نمره‌صفر"` & `"سایز بزرگ"` teasing (`party` shots 2–3) → actual `chapter` barber & XXL uniform payoff!

---

## 4. Complete Chronological Campaign Map

*(Cutscene total: `4` scenes, `39` shots, **`204.6 s`** — `10` intertitle cards, `28` subtitled shots incl. `7` `♥` lines, `1` silent entrance shot. Every `sub.by` actor index in `story.ts` was verified valid.)*

| Order | ID / Scene | Location (`bg`) | Story Beat & Objective | Emotional Tone | Continuity / Cause-Effect Verdict |
|---:|---|---|---|---|---|
| 1 | `prologue` (`41.2s`) | `street` | Year `1404`: Victor receives red-stamped draft envelope; 3 friends tease, then quiet `"دو سال کمه، نه؟"`. | Warm → shocked → playful → tender | **OK.** Clean inciting incident (`"شش مرحله تا اعزام"`). |
| 2 | S01 `محلهٔ خداحافظی` | `street` | Say goodbye to 6 neighbors (`mother`, 3 friends, `shop`, `elder`); collect 6 `خداحافظی`. | Nostalgic, heartfelt | **BLOCKED UX:** `game.message` unrendered since `db86377` — all 18 lines invisible! Also cats damage Victor. |
| 3 | S02 `اداره نظام وظیفه` | `office` | Stealth past 3 `clerk`s for 3 `مهر` stamps. Ending: **"برگهٔ اعزامت رسماً تأیید شد."** | Dry bureaucratic farce | **CONFLICTS w/ S06:** Draft paper is **already approved here**, making S06 redundant/contradictory. |
| 4 | S03 `بازار بزرگ` | `bazaar` | Explore for 4 `جوراب` wool socks; gain `double` jump boots. | Busy errand humor | **Minor gap:** offscreen `غرفه‌دار` speaks intro; sudden fantasy `"کفش پرنده"` unframed. |
| 5 | S04 `فرار از بدرقه` | `street` | Escape `mother` (`دمپایی‌به‌دست`) to **`ترمینال`** (`"رسیدی ایستگاه!"`). | Slapstick panic | **OUT OF ORDER:** Victor reaches the bus terminal **before** the farewell party (`S05`) and **before** re-visiting the office (`S06`)! |
| 6 | S05 `بام‌های شهر` | `rooftops` | Parkour + `dash` with 3 `کادو` gifts to rooftop farewell party. | Determined, festive | **OUT OF ORDER** after S04's terminal run (`"ایستگاه"`). |
| 7 | `party` (`42.5s`) | `rooftops` | **"شب آخر"** — cake, teapot, jokes on cucumbers/uniform/buzzcut, `"قول بده زنگ بزنی"`. | Loud comedy → quiet warmth | **Great emotional setup** for `chapter` — misplaced only because S04 already sent him to the terminal and S06 sends him *back* to the office next! |
| 8 | S06 `کارمندِ بی‌حوصله` | `office` | Boss fight (`clerk`, 3 phases): throws stamps/planes/folders; **"مُهر تأیید شد خورد! برگهٔ اعزام در دستته..."** | Frenetic Cuphead farce | **MAJOR BREAK:** Teleports from `"شب آخر"` rooftop party back to the office; **repeats S02's approval** with zero callback to S02! Player fires `'seal'` (`engine.ts:747`) instead of pillows; `grants: ['dash']` duplicates S05. |
| 9 | `chapter` (`68.2s`) | `day`→`barber`→`barracks` | Morning bus goodbye → 5 AM barracks barber (`نمره‌صفر`, head-swap, inner voices of friend & mom, mirror) → XXL uniform (`"چهارساله‌ست"`). | Bittersweet, iconic rite of passage | **Actually well developed** (14 shots!), *not* missing — **but** `suitcase` prop unused, `barber` holds scissors (not clippers), and final card says `"فصل دوم: در خدمت"` before S07 resets to Day 1! |
| 10 | S07 `روز اعزام` | `training` | Run-and-gun w/ pillows (`3 برگه`). Subtitle: **"سلام پادگان، خداحافظ موها!"** | Slapstick action | **REPEATS `chapter`:** Subtitle says `"خداحافظ موها!"` *after* hair was already shaved. Intro mentions `"اون بالش مال ماست"` with zero setup of pillow combat. |
| 11 | S08 `بازرسی آسایشگاه` | `barracks` | Stealth past `sergeant`/`officer` for 4 `پتو` (`آنکادر` bed inspection). | Tense comic stealth | **OK**, though dorm has **zero `bunk` platforms** (`bunk` type unused in `levels.ts`!) — feels like crate warehouse. |
| 12 | S09 `آشپزِ بزرگ` | `kitchen` | Boss fight (`chef`, 3 phases): pots/ladles/soup/tomatoes; rewards `چای`. | Absurdist mess-hall farce | **OK** standalone; minor mismatch: battle over soup/pots awards `چای` (`item: 'tea'`). |
| 13 | S10 `مانور کوهستان` | `mountain` | Precision climb w/ 4 `قمقمه`; Mom's letter (`شیرینی ته ساکت`). | Gritty-funny endurance | **Strong beat** (great Mom callback). |
| 14 | S11 `انبار تدارکات` | `warehouse` | Explore w/ `double`+`dash` for 4 `کلید`; punchline: `"یه جفت جوراب بود"`. | Mystery → deadpan joke | **OK**; sharp callback to S03's socks. |
| 15 | S12 `طوفان شن` | `dusk` | Escape `storm` to shelter (`دروازه`, `item: 'hat'`). | Urgent, dramatic | **Minor quirk:** `itemName: 'دروازه'` with `hat` icon (`levels.ts:276`). |
| 16 | S13 `نگهبانی شب` | `night` | Night watch gun stage (`4 چای`); offscreen `هم‌خدمتی` intro. | Lonely, eerie-comic | **Strong mood** — begs for a real visible bunkmate (`هم‌خدمتی`). |
| 17 | S14 `سرگروهبانِ بزرگ` | `night` | Final boss (`sergeant`, 3 phases): boots/whistle until he falls asleep; wins `مرخصی` pass. | Climactic, non-violent | **Subtitle defect:** promises `دمپایی` (no slipper attack exists). **Setup clash:** wins a *leave pass* (`مرخصی`), not discharge. |
| 18 | `ending` (`52.7s`) | `dusk`/`road` | Banner `"خوش برگشتی قهرمان!"`, 3 friends hug/tease, Victor says `"می‌ارزید"`, Mom brings hot tea; Card says **"دو سال سخت... تموم شد"**. | Triumphant → warm → tearful | **MAJOR CONTRADICTION:** S14 won a temporary **leave (`مرخصی`)**, yet shot 7 declares **2 years completed**. Backdrop is desert `dusk`/`road` (not home `street`). `shop` (tea promise!) & `elder` missing. |

### Emotional Arc Assessment
- **Farewell → Enlistment:** Strongest part (`prologue` → S01 → `party` → `chapter`), undermined only by S04/S05/S06 order and unrendered S01 text.
- **Service (S07–S13):** Good variety of comedic vignettes (inspection, mess hall, mountain, supply room, sandstorm, night watch), **but** missing **time passage** (no indicator that weeks/months pass) and **missing peer camaraderie** (no bunkmate!).
- **Leave vs Return Home:** Heartfelt lines (`"می‌ارزید"`, Mom's tea), **but** conflates **first leave (`مرخصی`)** with **end of service (`دو سال تموم شد`)** and skips returning to the actual neighborhood (`street`) with `shop`/`elder`.

---

## 5. Dialogue & Voice-Readiness Inventory

**No final dialogue written and no audio generated.** Every current text location classified:

| Category | Exact Source Location(s) | Current Count | Currently Rendered? | Notes for Future Voice Pass |
|---|---|---:|---|---|
| **Cutscenes** | `src/game/story.ts` (`prologue`, `party`, `chapter`, `ending`) | `28` subs (`7` `♥`) + `10` cards | **YES** (`App.tsx:338-341`) | Best-structured voice target; assign real friend names & replace hardcoded `'ویکتور'` w/ dynamic token or TTS-safe nickname. |
| **Character interactions (Main)** | `src/game/levels.ts:114-121` (S01 `npcs[].lines`) | `18` lines (`6` `♥`) | **NO** (`db86377` hid `game.message`) | **Critical Blocker:** invisible until CEO picks dialogue UI! |
| **Stage intros** | `src/game/levels.ts` (`level.intro`, all 14 stages) | `14` lines | **NO** (`game.message`) | Strong character-setting hooks currently wasted. |
| **Stage endings** | `src/game/levels.ts` (`level.ending`, all 14 stages) | `14` lines | **YES** (`App.tsx:365` complete card) | Also fired via `say()` on boss KO (`engine.ts:850`, hidden during KO anim). |
| **Letters (`P.S.`)** | `src/game/levels.ts` (S07–S14 `level.letter`) | `8` letters | **YES** (`App.tsx:366` complete card) | 6 of 8 say generic `'رفیق'`; distribute across `رضا`/`سجاد`/`پوریا`/`مغازه‌دار`/`حاجی`! |
| **Optional / ambient E-press** | `src/game/engine.ts:334` (`interact()`) | `3` lines | **NO** (`game.message`) | Uses `this.friendName` (`'رفیق'`). |
| **Enemy stomp / reaction barks** | `src/game/engine.ts:622-629` (`stompSpeaker`) | `7` lines (`1` unreachable: `cook`) | **NO** (`game.message`) | Cute comedic reactions (`پیشی`, `بز`, `موش`, `افسر`, `آشپز`, `کارمند`, `گروهبان`). |
| **Damage / death / stealth / chaser barks** | `src/game/engine.ts:397,409,424,652` | `8` lines | **NO** (`game.message`) | Short reactive barks — ideal for crisp SFX/voice stingers. |
| **Gameplay/system prompts** | `src/game/engine.ts:332,353,591,599,611,693` | `7` lines | **NO** (`game.message`) | Checkpoint, exit-ready, ability pickup notices. Should stay UI/HUD micro-toast, **not** voiced! |
| **Boss intro & phase reactions** | `levels.ts` (`intro`/`ending` only); `engine.ts:780` (`فاز ۲!`/`فاز ۳!` popup only) | `6` lines + `0` phase lines | Intro: **NO** · Ending: **YES** · Banners: **YES** | **Missing:** zero spoken/written phase-2/phase-3 boss taunts or defeat quips in all 3 fights. |
| **Menu idle speech bubbles** | `src/game/engine.ts:1032-1033` (`drawSceneSpeech`) | `2` lines | **YES** (Canvas, `width >= 800`) | Hidden on narrow/mobile screens (`engineSceneDraw.ts:219`). |
| **UI narrative / microcopy** | `src/App.tsx` (level cards, pause, gameover, mission bar, chapter headers) | ~`30+` UI strings | **YES** | Keep crisp; do not voice UI buttons. |

### Recommended Distinct Voice / Personality Directions *(not locked)*
| Character | Register & Energy | Pacing & Cadence | Key Distinction / Shift |
|---|---|---|---|
| **Victor** (`ویکتور`) | Mid-range warm young adult, earnest, slightly dry | Natural conversational | Deadpan exasperation in comedy; quiet sincerity on `"قول."` / `"می‌ارزید."`. |
| **Mother** (`مامان`) | Warm mature alto, caring, quick to worry | Brisk nagging in S04 → gentle hush on `♥` | Expressive warmth; slight laugh-through-tears on ending tea line. |
| **Friend 1 (`رضا`?)** | Bright tenor, upbeat, teasing leader | Fast, punchy, animated | Big grin delivery on jokes; suddenly hushed & protective on `♥` lines. |
| **Friend 2 (`سجاد`?)** | Relaxed baritone-tenor, wry, bookish | Measured, slightly ironic pauses | Calm deadpan timing (contrasts Friend 1's energy). |
| **Friend 3 (`پوریا`?)** | Full, jovial, rounded chest voice | Easygoing, chuckling | Sounds like he's smiling mid-sentence; softest vulnerability on `"...دو سال کمه"`. |
| **Shopkeeper (`مغازه‌دار`)** | Raspy middle-aged market warmth | Friendly singsong, quick punchline | Teasing credit-ledger joke, warm blessing at end. |
| **Elder (`حاجی`)** | Calm low gravelly baritone | Slow, unhurried, sage | Few words, heavy warmth; zero panic. |
| **Barber (`سلمانی`)** | Smooth mid baritone, matter-of-fact | Crisp, rhythmic (`"بعدی!"`) | Friendly neutrality while doing a cruel haircut. |
| **Clerk (`کارمند`)** | Nasally fatigued mid-tenor | Dragging, sighing, then snappy | Sleepy bureaucrat who flips into fast panic in Phase 3. |
| **Chef (`آشپز`)** | Booming chesty bass-baritone | Theatrical, proud | Treats awful mystery stew like royal cuisine. |
| **Officer (`افسر`)** | Clean crisp baritone | Clipped, formal, deadpan | Contrasts Sergeant by being *quietly* absurdly formal. |
| **Sergeant (`گروهبان`)** | Gruff loud gravel baritone | Barking staccato → sleepy yawn in KO | Classic comedic drill-instructor energy, softens slightly on defeat. |
| **Bunkmate (`هم‌خدمتی`, proposed)** | Tired friendly young tenor | Whispered/conspiratorial | Sounds half-asleep & instantly relatable (new peer voice!). |

---

## 6. Unused or Underused Content & Assets

- **Assets on disk (`public/images/`):** **`0` orphaned images** (all 51 referenced). However, **`cook-walk-sheet.webp`** is only ever seen during S09 boss idle/windup (`drawOverlayBoss`), never as a patrol (`0` placements).
- **Unused code types & props:**
  - `prop: 'suitcase'` (`story.ts:8`, `art3.ts:62-64`): **fully illustrated prop, `0` uses** despite Mom's `"ساک"` motif across 3 scenes!
  - `Mode: 'run'` (`levels.ts:1`), `CollectibleKind: 'boot'` (`levels.ts:2`), `Zone.kind: 'soap'` (`levels.ts:16`), `Platform.kind: 'bunk' | 'moving'` (`levels.ts:15` — **bunks missing from barracks S08!**), `DecorKind: 'locker'` via `D()` (`levels.ts:7`, used only as `H()`), `GroundStyle: 'road' | 'painted'` (`levels.ts:6`, `road` used only in `ending`).
  - `isHeart()` / `stripHeart()` (`levels.ts:349-350`): dead exports since `db86377`.
  - Unreachable patrol bark `engine.ts:627` (`cook`), plus unused `ENEMY_HP.cook` / `SIGHT.cook` / `PATROL_SPEED.cook`.
  - `audio.ts`: `PHRASES[0]` is never assigned across all 19 themes (`seed % 5` hits only `1, 2, 3, 4`).
- **Missing visual polish on existing narrative moments:**
  - `mother` (no slipper for S04), `barber` (no clippers in hand for `chapter`), `sergeant` (no whistle/slipper or distinct boss badge for S14).
  - `ending` uses `dusk`/`road` instead of `street` (home neighborhood).

---

## 7. Narrative Opportunities (Original, Culturally Recognizable)

Inspired by everyday Iranian conscription life *(original situations — no copied jokes or legal/regulatory claims)*:
1. **Morning formation (`صبحگاه`) micro-beat:** Everyone half-asleep pretending to listen to a microphone that screeches while counting backwards from 60 seconds.
2. **Phone-card queue (`کارت تلفن` / `تلفن همگانی`):** Classic coin/card payphone line outside the barracks — turns `"قول بده زنگ بزنی"` into an actual emotional beat connecting Ch.2 back to the 3 friends!
3. **Bunkmate (`هم‌خدمتی`) peer arc:** One relatable roommate (maybe shivering over a cold radiator or sneaking snacks inside a sock) who appears in S08 (helping fold `آنکادر`), S11 (lost his left boot), S13 (guard-duty password partner), and bids farewell before S14!
4. **Canteen (`بوفه`) & mystery-food humor:** Upgrading S09 (`آشپز`) with a tiny `بوفه` / tea-biscuit running gag and placing a `rat` cameo gag *outside* the kitchen.
5. **Uniform tailoring & missing boot-pair:** S07/S08 visual gag with rolled sleeves too long and mismatched boot sizes (tying in unused `CollectibleKind: 'boot'`!).
6. **Time-passage card markers in Ch.2:** Short calendar/stamp inter-beats (`هفتهٔ اول`, `ماه اول`, `آخرین نگهبانی`) or letter dates so service *feels* lived-through rather than one single afternoon before discharge.
7. **Endless paperwork / `"بعداً بیا"` callbacks:** Explicitly tie S02's clerks to S06's boss (`"برگه‌ات اشتباهی ممهور شد!"`) — instant hilarious cause-and-effect!
8. **Small quiet acts of friendship:** Sharing half a stale biscuit on night watch (`S13`), Mom's hidden sweet found in S10, and **paying off `مغازه‌دار`'s promised tea + `حاجی`'s nod in the neighborhood `ending`**.

---

## 8. Prioritized Narrative Recommendations

1. **P0 — Unblock in-game dialogue presentation (`db86377` / `game.message`):** Without visible dialogue, Stage 1 (`محلهٔ خداحافظی`), all 14 intros, and all character barks do not exist for the player.
2. **P0 — Establish canonical friend identities & split letter authorship:** Apply distinct names (`رضا`, `سجاد`, `پوریا` from `game-brief.txt` — pending CEO confirmation), replace generic `'رفیق'` across `levels.ts`/`story.ts`, and distribute S07–S13 letters across specific friends (+ 1 from `حاجی` or `مغازه‌دار`). Also fix `'ویکتور'` vs `'رفیق'` (`engine.ts:106`).
3. **P1 — Fix Chapter 1 causality (`S02 → S04 → S05 → S06 → chapter → S07`) & S14→`ending` timeline:**
   - Either reorder S02–S06 conceptually (e.g., S02 gets *preliminary* form, S06 gives the *final* stamp with direct callback to S02; S05 party happens *before* S04's terminal sprint) — OR adjust intros/endings so travel order is coherent!
   - Align S07's subtitle (`"خداحافظ موها!"`) so it doesn't replay the haircut already shown in `chapter`.
   - Resolve `ending`: choose **First Leave (`مرخصی`)** *or* **End of Service (`پایان خدمت`)**, add subtle Ch.2 time-passage stamps, and bring `ending` back to `street` with `مغازه‌دار` & `حاجی`!
4. **P1 — Promote `هم‌خدمتی` (bunkmate) & add Boss phase-change quips:** Create a distinct peer voice for S08/S13 and add 1 crisp taunt per boss phase (Ph2/Ph3) plus `S02 → S06` clerk callback.
5. **P2 — Align props, subtitles & unused assets:** Add `suitcase` prop to `chapter` shot 1 (`bus`), add `bunk` platforms to S08 barracks, reconcile S04 `"دمپایی"` / S14 `"دمپایی"` (either edit subtitle or add slipper attack/prop), and reconcile S03 `غرفه‌دار` vs `shop` + `cook` patrol/unused bark.
6. **P2 — Rewrite final dialogue *after* CEO decisions, then cast voices:** Lock script sheets by character voice direction (Section 5) before generating any audio.

---

## 9. Decisions Requiring CEO Approval

1. **In-game dialogue UI (`db86377`):** **(A)** compact in-world speech bubble above speaking character, **(B)** slim bottom subtitle strip, or **(C)** stay silent until voiced audio exists?
2. **Canonical friend names:** Confirm mapping of `friend` (orange jacket/note), `friend2` (glasses/tea), `friend3` (beanie/baklava) to **`رضا`**, **`سجاد`**, **`پوریا`** (from `public/game-brief.txt:8`) — or specify different names.
3. **Hero name customization:** Should `story.ts` dynamically substitute player's chosen `profile.name` (default `ویکتور`), or remain hardcoded `ویکتور`?
4. **Chapter 1 sequence (`S04`/`S05`/`S06`):** Keep level order and **rewrite narrative bridges** (e.g., S02=first form, S04=errand panic, S06=final stubborn clerk) — or **swap stage order** (`S05 party` → `S06 office` → `S04 terminal rush` → `chapter`)?
5. **Ending framing (`S14` + `ending`):** Is the finale **(A) First Leave (`مرخصی`)** ("first hard months done, more to go, friends waiting"), or **(B) End of Service (`پایان خدمت`)** ("two full years done", adjusting S14's `مرخصی` item to `کارت پایان خدمت`)?
6. **Slipper (`دمپایی`) & visual mismatches:** For S04 mother & S14 sergeant, update the **art/attacks** to include slippers, or update the **subtitles** to match current sprites/attacks?
7. **New character scope (`هم‌خدمتی`):** Authorize adding one illustrated bunkmate sprite for S08/S13 + adding `مغازه‌دار`/`حاجی` cameos into `ending` (plus optional `street` backdrop swap in `ending`)?
