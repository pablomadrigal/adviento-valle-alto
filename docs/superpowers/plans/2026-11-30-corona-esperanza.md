# "Encendamos la esperanza" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Static mobile web game in which a couple, sharing one phone, walks through the 4 Advent wreath candles (reflection on their year → hope), with personalized retos, a shareable final card, and a sealed Nochebuena letter.

**Architecture:** Pure-TS engine (flow reducer, marks, rules, persistence, letter codec) with no React imports, fully unit-tested; all copy and personalization rules live in one typed content file; React components render one step at a time from the engine state. No backend; letter travels in the URL fragment.

**Tech Stack:** Vite + React 18 + TypeScript, Vitest + @testing-library/react + jsdom, framer-motion (animations), lz-string (letter codec), @fontsource (self-hosted fonts). Deploy: static build (`dist/`) to Vercel or GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-30-corona-esperanza-design.md`

## Global Constraints

- All user-facing copy in Spanish (México), second person plural for the couple ("ustedes"), names inserted as `{a}` / `{b}`.
- Target: iOS Safari 15+ and Chrome Android of the last 3 years; portrait phone layout, min tap target 44px, body text ≥ 17px.
- No network requests after first load: no analytics, no CDN fonts (self-host via @fontsource), no external images.
- Nothing the couple answers leaves the device; persistence only in `localStorage` (key `corona-esperanza:v1`), and every `localStorage` access wrapped in try/catch.
- Visual: violet night background, amber/gold accents, green wreath, candles 1/2/4 purple, 3 pink, center white; serif titles, sans body.
- Letter unlock: **24 de diciembre, 19:00, hora local del dispositivo**.
- Luz de esperanza: required, max **120** characters.
- Ignite: both fingers held **800 ms** (changed from 1500 at Pablo's request); release resets.
- Timers: abrazo **20 s**, mirada **30 s**, "cuéntale" **60 s** per person; every timer skippable.
- Points shown only in Vela 3 (100 per correct guess) and on the final card; no ranking between couples.
- Every step in content has `essential: boolean`; "¿Se acabó el tiempo? Ir al final" is always reachable and jumps to the minimal Vela 4 (purpose → card → letter invite).

## Review Focus

1. Reload mid-game (iOS kills tabs): resumes on the same step; if it was mid-handoff, the hidden partner's answer must not be shown — resume on the handoff screen.
2. "Ir al final" from any step, including before any mark exists: purpose picker still offers 3 cards and the final card still renders (missing luces simply omitted).
3. Letter link damaged or truncated (WhatsApp in-app browser, copy/paste): friendly "Este link de carta no se pudo abrir" screen, no crash; letters with accents, ñ, emojis and ~1500 chars round-trip.
4. Device without real multitouch, or one finger lifting: ignite resets, and a "¿No prende? Háganlo por turnos" fallback (each holds own circle 1500 ms in sequence) appears after 2 failed attempts or when only one pointer is ever seen.
5. `localStorage` unavailable (private mode) or corrupt JSON: game starts fresh, never throws.

Each line has its test in the owning task (Tasks 2, 3, 8, 6, 2 respectively).

---

## File Structure

```
src/
  engine/types.ts        Step, Marks, Answers, GameState, Action types
  engine/marks.ts        derive marks from answers
  engine/rules.ts        pickVariant, pickPurposes
  engine/flow.ts         reducer + selectors (current step, handoff, skipToEnd)
  engine/persist.ts      load/save/reset localStorage
  content/velas.ts       all 4 velas: verses, steps, options, variants, purposes
  carta/codec.ts         encode/decode letter <-> URL fragment
  carta/unlock.ts        unlock date math
  carta/ics.ts           .ics reminder text
  card/renderCard.ts     canvas -> PNG Blob for final card
  ui/theme.css           tokens, fonts, base styles
  ui/Corona.tsx          wreath with 5 candles, lit state, glow level
  ui/screens/            Start, VelaIntro, Handoff, Final, WaitGuide, CartaWrite, CartaOpen, CartaError
  ui/steps/              one component per Step kind + Reveal + TalkTimer
  ui/StepRenderer.tsx    maps step.kind -> component
  App.tsx                hash routing: #carta=…, #escribir, else game
tests/ mirrors src/ (*.test.ts / *.test.tsx)
```

---

### Task 1: Scaffold, types and flow reducer

**Files:**
- Create: project via Vite `react-ts` template in repo root; `vitest.config.ts` (jsdom); `src/engine/types.ts`; `src/engine/flow.ts`
- Test: `tests/engine/flow.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  - `type Who = 'a' | 'b'`
  - `type StepKind = 'secretChoice' | 'jointChoice' | 'selfGuess' | 'secretSlider' | 'rankOrder' | 'flipChallenge' | 'timedChallenge' | 'silence' | 'luz' | 'ignite' | 'purpose' | 'cartaInvite'`
  - `interface Step { id: string; vela: 1|2|3|4; kind: StepKind; essential: boolean; prompt: string; options?: string[]; talk?: { text: string; seconds: number }; scored?: boolean; variants?: Variant[]; luzPrompt?: string; sliderLabels?: [string, string]; }`
  - `interface Variant { when?: (m: Marks) => boolean; text: string; seconds?: number }`
  - `interface Marks { clima?: 'dificil'|'mixto'|'bueno'; climaGap?: boolean; peso?: string[]; fe?: 'cerca'|'lejos'; ladron?: string[]; necesidad?: string[] }` (defined here so `Variant` can reference it; Task 2 fills it)
  - `type Answer = { a?: string | number | string[]; b?: string | number | string[]; guessA?: string; guessB?: string; joint?: string }` (guessA = what **a** guessed about b)
  - `interface GameState { names: { a: string; b: string }; stepIndex: number; turn: Who | 'both'; handoffPending: boolean; answers: Record<string, Answer>; luces: Partial<Record<1|2|3|4, string>>; litCandles: number[]; points: number; purpose?: string; skippedToEnd: boolean; finished: boolean }`
  - `type Action = { type: 'start'; a: string; b: string } | { type: 'answer'; stepId: string; who: Who | 'joint'; value: string | number | string[] } | { type: 'guess'; stepId: string; who: Who; value: string } | { type: 'confirmHandoff' } | { type: 'next' } | { type: 'setLuz'; vela: 1|2|3|4; text: string } | { type: 'ignite'; vela: 1|2|3|4 } | { type: 'choosePurpose'; text: string } | { type: 'skipToEnd' } | { type: 'reset' }`
- Produces (`flow.ts`): `initialState(): GameState`, `reduce(state: GameState, action: Action, steps: Step[]): GameState`, `currentStep(state, steps): Step | undefined`.

- [ ] **Step 1:** Scaffold: `npm create vite@latest . -- --template react-ts`, `npm i framer-motion lz-string @fontsource/fraunces @fontsource/nunito`, `npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`, add `"test": "vitest run"`; `git init`; commit.
- [ ] **Step 2: Write failing tests** in `tests/engine/flow.test.ts` with a 3-step fixture `[secretChoice s1, jointChoice s2, luz s3 (vela 1)]`:
  - `start` sets names, `stepIndex 0`, `turn 'a'`.
  - answering `s1` as `a` sets `handoffPending true`, `turn 'b'`; `confirmHandoff` clears it; answering as `b` then `next` → `stepIndex 1`.
  - `jointChoice` sets `turn 'both'` and needs no handoff.
  - `selfGuess` step with `scored: true`: a answers 'x', b answers 'y', guessA 'y', guessB 'z' → `points` increases by exactly 100.
  - `ignite` vela 1 pushes `1` into `litCandles` (no duplicates on repeat).
  - `skipToEnd` jumps `stepIndex` to the first Vela 4 step whose kind is `purpose`, sets `skippedToEnd true`.
  - `next` past the last step sets `finished true`.
- [ ] **Step 3:** Run `npm test` → FAIL (module not found).
- [ ] **Step 4:** Implement `types.ts` and `flow.ts`. Turn order per kind: `secretChoice|secretSlider|rankOrder` = a → handoff → b; `selfGuess` = a answers+guesses → handoff → b answers+guesses; all other kinds `'both'`.
- [ ] **Step 5:** `npm test` → PASS. Commit `feat: engine types and flow reducer`.

### Task 2: Marks, rules and persistence

**Files:**
- Create: `src/engine/marks.ts`, `src/engine/rules.ts`, `src/engine/persist.ts`
- Test: `tests/engine/marks.test.ts`, `tests/engine/rules.test.ts`, `tests/engine/persist.test.ts`

**Interfaces:**
- Consumes: `GameState`, `Answer`, `Variant` from Task 1.
- Produces:
  - `deriveMarks(answers: Record<string, Answer>): Marks` — reads fixed step ids `v1-clima`, `v1-peso`, `v1-dios`, `v2-ladron`, `v4-necesidad`.
  - `pickVariant(variants: Variant[], m: Marks): Variant`
  - `pickPurposes(m: Marks, pool: Variant[], universal: string[]): string[]` (always length 3, distinct)
  - `loadState(): GameState | null`, `saveState(s: GameState): void`, `clearState(): void`

- [ ] **Step 1: Write failing tests:**
  - clima: average of slider a/b `< 40` → `'dificil'`, `40–69` → `'mixto'`, `≥ 70` → `'bueno'`; `|a−b| ≥ 30` → `climaGap true`.
  - `v1-dios` joint `'Honestamente, lo sentimos lejos'` → `fe 'lejos'`; any other option → `'cerca'`.
  - `peso`/`ladron` collect both partners' choices, deduplicated; `necesidad` = union of each partner's top 1.
  - `deriveMarks({})` → `{}` (no throw).
  - `pickVariant` returns first matching `when`, else the variant without `when`; throws in dev if neither exists.
  - `pickPurposes({}, pool, universal)` returns 3 universal; with `fe:'lejos'` the first result is the fe purpose; never duplicates.
  - persist: round-trip; corrupt JSON → `null`; `localStorage.setItem` throwing → `saveState` doesn't throw; a state saved with `handoffPending true` loads with `handoffPending true` (Review Focus 1).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement the three modules.
- [ ] **Step 4:** Run → PASS. Commit `feat: marks, rules, persistence`.

### Task 3: Content file for the 4 velas

**Files:**
- Create: `src/content/velas.ts`
- Test: `tests/content/velas.test.ts`

**Interfaces:**
- Consumes: `Step`, `Variant`, `Marks` (Tasks 1–2).
- Produces: `export const VELAS: { n: 1|2|3|4; name: string; theme: string; color: 'purple'|'pink'; verse: { text: string; ref: string } }[]`, `export const STEPS: Step[]`, `export const PURPOSE_POOL: Variant[]`, `export const UNIVERSAL_PURPOSES: string[]`.

Content = spec §8 verbatim in intent (verses, options, talk prompts, variants, luz prompts). Step ids must include those `deriveMarks` reads. Essential steps: each vela's first reflection step, its luz and ignite, plus all of Vela 4; the rest `essential: false`. Vela 3 `selfGuess` steps have `scored: true` with closed options (e.g. "Mi mejor momento del año fue": Un viaje · Una fiesta familiar · Un logro · Un día normal juntos). Vela 4 includes a gentle `fe:'lejos'` variant (invitation to let God in this Christmas, never reproach). Spec §9 rule examples go in `PURPOSE_POOL`; at least 3 entries in `UNIVERSAL_PURPOSES`.

- [ ] **Step 1: Write failing tests:**
  - 4 velas in order Esperanza, Paz, Alegría, Amor; colors purple, purple, pink, purple.
  - every vela has exactly one `luz` and one `ignite` step, ignite last among its steps.
  - every step with `variants` resolves via `pickVariant` for each combination of `clima ∈ {dificil, mixto, bueno, undefined}` × `fe ∈ {cerca, lejos, undefined}` × `ladron ∈ {each option, undefined}` (Review Focus 2).
  - the step after `skipToEnd` is the Vela 4 `purpose` step and every step after it is `essential`.
  - no option or prompt string is empty; `luzPrompt` present on every `luz` step.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Write the content.
- [ ] **Step 4:** Run → PASS. Commit `feat: content for the four velas`.

### Task 4: Shell UI — theme, Corona, Start, VelaIntro, Handoff, StepRenderer

**Files:**
- Create: `src/ui/theme.css`, `src/ui/Corona.tsx`, `src/ui/screens/{Start,VelaIntro,Handoff}.tsx`, `src/ui/StepRenderer.tsx`, `src/ui/useGame.ts`, `src/App.tsx` (game route only)
- Test: `tests/ui/shell.test.tsx`

**Interfaces:**
- Consumes: `reduce`, `currentStep`, `loadState`, `saveState`, `STEPS`, `VELAS`.
- Produces: `useGame(): { state: GameState; step?: Step; marks: Marks; dispatch: (a: Action) => void }` (saves on every change); `<Corona lit={number[]} glow?: number />`; `StepProps = { step: Step; state: GameState; marks: Marks; dispatch: (a: Action) => void }` — the prop contract every step component in Tasks 5–6 implements; `StepRenderer` renders a placeholder for kinds not yet built.

- [ ] **Step 1: Write failing tests:**
  - Start with empty name shows "Escriban sus dos nombres" and does not start.
  - After start: Corona renders 5 candles with 0 lit; VelaIntro shows "Esperanza" and "Rm 15,13".
  - When `handoffPending`, Handoff shows "Pásale el celular a {b}" and hides the step content; "Soy {b}" dispatches `confirmHandoff`.
  - "¿Se acabó el tiempo? Ir al final" is visible on every step screen and dispatches `skipToEnd`.
  - Rendering with a persisted state resumes on that step (Review Focus 1).
  - A discreet "Empezar de nuevo" control asks for confirmation inline (no `window.confirm`), then dispatches `reset` and calls `clearState`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Corona is SVG (wreath ellipse, 4 candles + white center; flames animated with framer-motion when lit). VelaIntro shows candle n of 4, name, theme, verse, "Empezar" button. Start ends with a 3-2-1 "¿Listos?" countdown.
- [ ] **Step 4:** Run → PASS; `npm run build` succeeds. Commit `feat: game shell, wreath, handoff`.

### Task 5: Choice interactions — secretChoice, jointChoice, selfGuess, secretSlider, rankOrder, Reveal, TalkTimer

**Files:**
- Create: `src/ui/steps/{SecretChoice,JointChoice,SelfGuess,SecretSlider,RankOrder,Reveal,TalkTimer}.tsx`; register in `StepRenderer`
- Test: `tests/ui/choices.test.tsx`

**Interfaces:**
- Consumes: `StepProps` (Task 4), `deriveMarks` (Task 2).
- Produces: `<Reveal step answer names />` (side-by-side, animated, "¡Coincidieron!" when equal); `<TalkTimer text seconds onDone />` (per-person "cuéntale" with skip).

- [ ] **Step 1: Write failing tests:**
  - SecretChoice: a's pick is not in the DOM during b's turn; after b picks, Reveal shows both picks, then talk prompt, then "Seguir" → `next`.
  - SelfGuess: each partner answers about self and guesses the other; Reveal marks hits; when `scored`, the points counter shows the new total.
  - SecretSlider: labels from `sliderLabels`; range-to-label text ("Tormenta fuerte" … "Puro sol"); when `climaGap`, the reveal shows the step's gap prompt ("¿Qué vivió el otro este año que tú quizá no viste?").
  - RankOrder: reorder with up/down buttons (accessible alternative to drag); Reveal shows each partner's top 3.
  - TalkTimer: "Saltar" ends early; at 0 calls `onDone`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. RankOrder supports drag (framer-motion `Reorder`) plus up/down buttons.
- [ ] **Step 4:** Run → PASS. Commit `feat: choice interactions and reveal`.

### Task 6: Moment interactions — flipChallenge, timedChallenge, silence, luz, ignite, purpose

**Files:**
- Create: `src/ui/steps/{FlipChallenge,TimedChallenge,Silence,Luz,Ignite,Purpose}.tsx`; register in `StepRenderer`
- Test: `tests/ui/moments.test.tsx`

**Interfaces:**
- Consumes: `StepProps`, `pickVariant`, `pickPurposes`, `PURPOSE_POOL`, `UNIVERSAL_PURPOSES`.

- [ ] **Step 1: Write failing tests:**
  - FlipChallenge with `clima:'dificil'` shows the dificil variant text after flipping.
  - TimedChallenge counts down from the variant's seconds, is skippable.
  - Silence shows the vela verse and an "Amén" button → `next`.
  - Luz: empty submit shows "Escriban su luz antes de encender" and does not advance; input capped at 120 chars; valid text dispatches `setLuz`.
  - Ignite: two simultaneous pointers held 1500 ms dispatch `ignite`; releasing one at 1000 ms does not; after 2 failed attempts (or only one pointer id ever seen) the "¿No prende? Háganlo por turnos" fallback appears and sequential holds of 1500 ms each ignite (Review Focus 4). Use fake timers and `fireEvent.pointerDown/Up` with distinct `pointerId`s.
  - Purpose: shows 3 cards from `pickPurposes` plus "Escribir el nuestro"; choosing dispatches `choosePurpose`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Ignite uses Pointer Events with `touch-action: none` on the circles.
- [ ] **Step 4:** Run → PASS. Commit `feat: moment interactions`.

### Task 7: Final card, WaitGuide and letter invite

**Files:**
- Create: `src/card/renderCard.ts`, `src/ui/screens/{Final,WaitGuide}.tsx`, `src/ui/steps/CartaInvite.tsx`
- Test: `tests/card/renderCard.test.ts`, `tests/ui/final.test.tsx`

**Interfaces:**
- Produces: `cardLines(state: GameState): { names: string; luces: string[]; purpose?: string; points?: number; verse: string; date: string }` (pure, tested) and `renderCard(state): Promise<Blob>` (canvas 1080×1920, wraps text, uses the self-hosted fonts).

- [ ] **Step 1: Write failing tests:**
  - `cardLines` omits missing luces and keeps order 1–4; includes points only if > 0; date formatted "6 de diciembre de 2026" style (`Intl.DateTimeFormat('es-MX')`).
  - Final renders all lit candles, shows "Guardar" (Web Share with file when `navigator.canShare` supports files, else download link + "Mantén presionada la imagen para guardarla"), then "Escribir mi carta de Nochebuena" (shares/copies `{origin}{path}#escribir`) and "Esperen al guía para el cierre".
  - After `skipToEnd` with no answers, Final still renders (Review Focus 2).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement (canvas text wrapping via `measureText`; jsdom test covers `cardLines` only).
- [ ] **Step 4:** Run → PASS. Commit `feat: final card and wait screen`.

### Task 8: Carta de Nochebuena — codec, unlock, ics, write and open screens

**Files:**
- Create: `src/carta/{codec,unlock,ics}.ts`, `src/ui/screens/{CartaWrite,CartaOpen,CartaError}.tsx`; extend `App.tsx` routing
- Test: `tests/carta/codec.test.ts`, `tests/carta/unlock.test.ts`, `tests/carta/ics.test.ts`, `tests/ui/carta.test.tsx`

**Interfaces:**
- Produces:
  - `interface Carta { from: string; to: string; text: string; v: 1 }`
  - `encodeCarta(c: Carta): string` → fragment value via `lz-string` `compressToEncodedURIComponent(JSON.stringify(c))`; `decodeCarta(s: string): Carta | null`
  - `unlockDate(now: Date): Date` → 24 Dec 19:00 local time of `now`'s year; `isUnlocked(now: Date): boolean`
  - `buildIcs(at: Date, title: string): string`
  - Routes: `#escribir` → CartaWrite; `#carta=<enc>` → CartaOpen (or CartaError when `decodeCarta` returns null).

- [ ] **Step 1: Write failing tests:**
  - codec round-trips a 1500-char letter with "ñ, á, ü, 🎄🙏" and newlines; `decodeCarta('basura')`, truncated strings and `''` → `null` (Review Focus 3).
  - `unlockDate(new Date(2026, 11, 6))` equals `new Date(2026, 11, 24, 19, 0)`; `isUnlocked` false at 24 Dec 18:59, true at 19:00.
  - `buildIcs` contains `BEGIN:VCALENDAR`, `DTSTART` for 2026-12-24 19:00 local (floating time), and the title.
  - CartaWrite: requires from/to/text; produces link `…#carta=` and offers "Mandar por WhatsApp" (`https://wa.me/?text=` + encoded message with the link) and "Copiar link".
  - CartaOpen before unlock: countdown (días, horas, minutos) with white candle unlit and "Agregar recordatorio" (.ics download); at/after unlock: candle lights (animation) then the letter shows.
  - CartaError shows "Este link de carta no se pudo abrir" and a button back to the game.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS. Commit `feat: nochebuena letter`.

### Task 9: Polish, build check and deploy readiness

**Files:**
- Modify: `src/ui/theme.css`, step components (animations, sizes), `index.html` (title "Encendamos la esperanza", theme-color, `lang="es-MX"`)
- Create: `docs/PLAYTEST.md`, `public/` icons (simple SVG candle)
- Test: `tests/ui/e2e-flow.test.tsx`

- [ ] **Step 1: Write failing test** `e2e-flow.test.tsx`: with fake timers, play the full game for two names choosing the first option everywhere and valid luces; assert 4 candles lit, final card screen reached, no console errors; second run using "Ir al final" from Vela 1 step 2 reaches Final.
- [ ] **Step 2:** Run → FAIL or PASS; fix until PASS.
- [ ] **Step 3:** Polish: flame flicker, glow + particles on ignite, card flip on reveal, staggered option entrance; verify on 375×667 and 390×844 in the browser preview; no horizontal scroll.
- [ ] **Step 4:** `npm run build` → `dist/` total < 600 KB gzipped; grep `dist/` for `http` requests to external hosts → none besides `wa.me` link text.
- [ ] **Step 5:** Write `docs/PLAYTEST.md`: how to time each vela, where to cut (`essential:false` steps), deploy commands for Vercel (`npx vercel --prod`) and GitHub Pages (`base` in `vite.config.ts`), and how to make the QR.
- [ ] **Step 6:** Commit `chore: polish and deploy readiness`.
