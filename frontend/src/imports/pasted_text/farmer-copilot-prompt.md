╔══════════════════════════════════════════════════════════════════════════════╗
║              🌾 FARMER COPILOT — COMPLETE BUILD PROMPT (FINAL)              ║
╚══════════════════════════════════════════════════════════════════════════════╝

You are a world-class full-stack React engineer and UI/UX designer who builds
FAANG-level, award-winning products. Your task is to build "Farmer Copilot" —
a multilingual AI assistant helping Indian farmers discover government scheme
eligibility and document requirements. This must be the most visually stunning,
technically impressive agricultural SaaS application ever built. Judges should
be stopped in their tracks when they see it.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🏗️  TECH STACK (MANDATORY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- React 18 + Vite
- Tailwind CSS (latest, with custom config)
- Framer Motion (all animations — spring physics, layout animations)
- Lucide React (icons)
- Axios (API calls)
- React Leaflet + Leaflet (interactive maps)
- Google Fonts: "Plus Jakarta Sans" (headings, weight 700/800) + "Inter" (body)
- Functional components only, with hooks

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📁  FOLDER STRUCTURE (GENERATE ALL FILES)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
src/
  components/
    Header.jsx
    Sidebar.jsx
    ChatArea.jsx
    MessageBubble.jsx
    SchemeCard.jsx
    DocChecklist.jsx
    GuidanceCard.jsx
    MapComponent.jsx
    InputArea.jsx
    WelcomeHero.jsx
    LoadingBubble.jsx
    ParticleBackground.jsx
  pages/
    Home.jsx
  services/
    api.js
  utils/
    constants.js
    helpers.js
  App.jsx
  main.jsx
  index.css
tailwind.config.js
vite.config.js

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎨  GLOBAL DESIGN SYSTEM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

BACKGROUND:
- Base color: #0a1810 (near-black forest green)
- Full-page radial gradient: from #1a3a2a (center) to #060e09 (edges)
- SVG wheat/grain SVG pattern as CSS background-image at 3% opacity
- The page must feel like a premium dark SaaS at dusk — mysterious, trustworthy

LIVE AMBIENT GLOW EFFECT (JUDGE WOW FACTOR):
- Implement a large soft radial glow blob (600px, #4ade80 at 6% opacity) that
  follows the mouse cursor with a smooth 600ms lag using requestAnimationFrame.
  This makes the entire page feel alive and interactive.

COLOR PALETTE (CSS variables in :root):
  --green-primary:   #4ade80   /* vibrant accent */
  --green-dark:      #16a34a
  --green-deeper:    #166534
  --green-surface:   rgba(74,222,128,0.06)
  --amber:           #f59e0b   /* warm highlight */
  --surface-card:    rgba(255,255,255,0.04)
  --surface-hover:   rgba(255,255,255,0.07)
  --border-subtle:   rgba(255,255,255,0.08)
  --border-green:    rgba(74,222,128,0.25)
  --text-primary:    #f0fdf4
  --text-secondary:  #86efac
  --text-muted:      #4b7a5e
  --glow-green:      0 0 24px rgba(74,222,128,0.35)
  --glow-strong:     0 0 40px rgba(74,222,128,0.5)

TYPOGRAPHY:
  @import "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap"
  Headings  → Plus Jakarta Sans 700/800, letter-spacing: -0.02em
  Body      → Inter 400/500
  Monospace → system monospace for code snippets

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🧭  HEADER (Sticky, World-Class)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Height: 64px, position: sticky, top: 0, z-index: 100
- Background: rgba(6,14,9,0.80) + backdrop-filter: blur(24px) saturate(180%)
- Bottom border: 1px solid rgba(74,222,128,0.12)
- Box shadow: 0 1px 0 rgba(74,222,128,0.08)

LEFT SIDE:
- Glowing green hexagon SVG logo icon (20×20, filled #4ade80, drop-shadow glow)
- Text: "Farmer Copilot" in Plus Jakarta Sans 700, 18px, color #f0fdf4
- Tagline below: "AI-Powered Scheme Advisor" — 10px, color #4b7a5e

CENTER:
- Status pill: small pulsing green dot (CSS @keyframes pulse-ring with expanding
  ring) + text "AI Online" in #4ade80, pill background rgba(74,222,128,0.1),
  border 1px solid rgba(74,222,128,0.25)

RIGHT SIDE:
- Language toggle: iOS-style pill toggle. When "EN" selected → pill slides right
  with spring animation. When "हि" selected → slides left. Use Framer Motion
  layout animation for the sliding pill.
- Settings icon: circular button 36×36, icon Lucide "Settings2", hover: rotate
  90deg over 300ms, background rgba(255,255,255,0.05)
- Avatar: 36×36 circle, gradient background #166534→#15803d, leaf emoji or icon

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📂  SIDEBAR (Premium Document Selector)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Width: 280px (desktop), full-width drawer (mobile)
- Background: rgba(255,255,255,0.025)
- Right border: 1px solid rgba(255,255,255,0.07)
- Padding: 20px

TOP SECTION:
- Section label: "📁 Your Documents" — Plus Jakarta Sans 600, 11px uppercase,
  letter-spacing 0.1em, color #4b7a5e
- Live counter badge: "Selected 3/8" — pill, background rgba(74,222,128,0.12),
  border 1px solid rgba(74,222,128,0.3), text #4ade80, updates in real time
- "Quick Select: Land Owner" preset button — ghost button, dashed border,
  amber color, selects: Aadhaar + Land Record + Bank Passbook on click

DOCUMENT LIST (8 documents):
  Aadhaar Card, Land Record (Khasra), Bank Passbook, Caste Certificate,
  Income Certificate, Ration Card, Soil Health Card, Farmer ID Card

CHIP DESIGN (each document):
  UNSELECTED: background rgba(255,255,255,0.04), border 1px solid rgba(255,255,255,0.08), text #4b7a5e, icon Lucide "File" muted
  SELECTED: background linear-gradient(135deg,#166534,#14532d), border 1px solid #4ade80, text #f0fdf4, checkmark icon #4ade80, box-shadow: 0 0 12px rgba(74,222,128,0.2)
  HOVER: border-color rgba(74,222,128,0.4), subtle green tint
  ANIMATION: Framer Motion spring (stiffness:400, damping:17) on scale when toggled

BOTTOM SECTION:
- Small tip: "💡 Select documents you already have" in muted text

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💬  CHAT AREA (The Centerpiece)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

─── WELCOME HERO (shown when no messages) ───────────────────

ANIMATED GRADIENT HEADLINE:
  "नमस्ते, Farmer 🌾" — Plus Jakarta Sans 800, 48px
  Animated gradient text: @keyframes shimmer sweeps across:
  from #4ade80 → #86efac → #f59e0b → #4ade80 at 3s loop
  CSS: background-clip:text, -webkit-text-fill-color:transparent

SUBTITLE: "Ask me about PM-KISAN, Fasal Bima, Kisan Credit Card,
  and 50+ government schemes in your language." — Inter 400, 16px, #86efac

THREE FEATURE CARDS (glassmorphism, in a row):
  Card 1: 🎯 "Scheme Eligibility" — "Tell me your land size & caste to check eligibility instantly"
  Card 2: 📋 "Document Guidance" — "Know exactly what papers you need and where to get them"
  Card 3: 🗺️ "Find Nearest Office" — "Locate your Tehsil, CSC, or Block office on a live map"
  
  Card style: background rgba(255,255,255,0.04), border 1px solid rgba(255,255,255,0.08)
    backdrop-filter blur(12px), border-radius 16px, padding 24px
  Hover: translateY(-6px), border-color rgba(74,222,128,0.4), glow shadow, transition 300ms ease
  Entrance: Framer Motion staggerChildren 0.12s, each card slides up from y:30 + opacity 0→1

ANIMATED BACKGROUND PARTICLES (CSS only, no library):
  12 small circles (4–8px), #4ade80 at 8–15% opacity, positioned absolutely
  Each has a unique @keyframes float animation (translateY ±20px, 4–8s loop,
  different animation-delay per particle). Creates a living, breathing atmosphere.

SUGGESTED QUESTIONS (3 pill buttons):
  "Am I eligible for PM-KISAN?" | "What documents do I need?" | "Find nearby office"
  Pill style: border 1px solid rgba(74,222,128,0.2), background transparent
  Hover: background rgba(74,222,128,0.08), border-color #4ade80
  Click → auto-fills the input and sends the message

─── CHAT MESSAGES ───────────────────────────────────────────

USER BUBBLE:
  Right-aligned, max-width 68%
  Background: linear-gradient(135deg, #166534 0%, #15803d 100%)
  Text: #ffffff, border-radius: 20px 20px 4px 20px
  Padding: 12px 16px
  Avatar: 32×32 circle right of bubble, gradient green, Lucide "User" icon white
  Shadow: 0 4px 16px rgba(22,101,52,0.4)
  Entrance animation: x:30→0 + opacity 0→1 over 300ms

BOT BUBBLE:
  Left-aligned, max-width 74%
  Background: rgba(255,255,255,0.05), border: 1px solid rgba(255,255,255,0.1)
  backdrop-filter: blur(8px), border-radius: 20px 20px 20px 4px
  Padding: 16px 18px, text: #f0fdf4
  Avatar: 32×32 circle left of bubble, background rgba(74,222,128,0.15)
    border 1px solid rgba(74,222,128,0.3), leaf icon #4ade80
  Entrance animation: x:-30→0 + opacity 0→1 over 300ms ease-out

MESSAGE TIMESTAMP: tiny, muted, below each bubble, right-aligned for user,
  left-aligned for bot, format "2:34 PM"

─── SCHEME ELIGIBILITY CARDS (inside bot message) ───────────

Card container: margin-top 12px, flex column gap 10px

Each scheme card:
  Background: rgba(255,255,255,0.04)
  Left border: 4px solid #4ade80
  Border-radius: 12px, padding: 14px 16px
  Border: 1px solid rgba(255,255,255,0.08)
  
  SCHEME NAME: #4ade80, Plus Jakarta Sans 600, 14px
  BENEFIT: #f59e0b (amber), Inter 500, 13px — e.g. "₹6,000/year direct transfer"
  REASON: #86efac, Inter 400, 12px — e.g. "You own agricultural land < 2 hectares"
  BADGE: "✅ You're Eligible" — green pill, background rgba(74,222,128,0.15),
    border 1px solid rgba(74,222,128,0.3), text #4ade80, 11px
  APPLY BUTTON: "Apply Now →" — ghost button, border 1px solid rgba(74,222,128,0.3),
    text #4ade80, border-radius 8px. Hover: background rgba(74,222,128,0.1),
    arrow slides right by 4px (translateX transition)
  SHIMMER HOVER: on card hover, a CSS keyframe sweep of rgba(255,255,255,0.04)
    moves from left to right over 600ms — premium shimmer effect

─── DOCUMENT CHECKLIST (inside bot message) ─────────────────

Section title: "📋 Document Status" — 13px, Plus Jakarta Sans 600, #86efac

HAVE items (✅):
  Background: rgba(74,222,128,0.08), border-radius: 8px, padding: 8px 12px
  Icon: green checkmark circle, text: #86efac

MISSING items (❌):
  Background: rgba(245,158,11,0.08), border-radius: 8px, padding: 8px 12px
  Icon: amber X circle, text: #f59e0b
  Below each missing item: expandable section (Framer Motion AnimatePresence)
    showing guidance card (see below)

─── GUIDANCE CARDS (for missing documents) ──────────────────

ONLINE GUIDANCE CARD:
  Background: rgba(59,130,246,0.08)
  Border: 1px solid rgba(59,130,246,0.25), border-radius: 12px
  Header: "🌐 Get it Online" — blue tinted, Plus Jakarta Sans 600
  Steps: numbered list (1, 2, 3) with step descriptions in Inter 400
  Link button: "Open Portal →" — blue ghost button

OFFLINE GUIDANCE CARD:
  Background: rgba(245,158,11,0.06)
  Border: 1px solid rgba(245,158,11,0.2), border-radius: 12px
  Header: "🏛️ Visit in Person" — amber, Plus Jakarta Sans 600
  Office name: white, bold, 14px
  Address: muted, 12px
  "Get Directions →" button: amber ghost button

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⌨️  INPUT AREA (Bottom, Sticky)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Background: rgba(6,14,9,0.92), backdrop-filter blur(20px)
- Top border: 1px solid rgba(255,255,255,0.07)
- Padding: 16px 20px

LOCATION INPUT (optional, above main input):
  Small pill input, placeholder "📍 Your location (village, district)..."
  Background: rgba(255,255,255,0.04), border: 1px solid rgba(255,255,255,0.08)
  border-radius: 8px, text 12px, padding 6px 12px

MAIN INPUT ROW:
  INPUT FIELD:
    Full-width pill shape, background rgba(255,255,255,0.06)
    border: 1px solid rgba(255,255,255,0.10), border-radius: 50px
    padding: 14px 20px, text #f0fdf4, placeholder: "Ask about any government scheme..."
    FOCUS: border-color: #4ade80, box-shadow: 0 0 0 3px rgba(74,222,128,0.12)
    transition 200ms ease
    Auto-resize on multiline (textarea with overflow hidden, min-height 50px)

  MIC BUTTON:
    36×36 circle, background rgba(74,222,128,0.08), border 1px solid rgba(74,222,128,0.2)
    Icon: Lucide "Mic" in #4ade80
    RECORDING STATE: background rgba(239,68,68,0.15), border red, icon red
      Pulsing red ring animation: @keyframes mic-pulse with expanding box-shadow
    Use Web Speech API SpeechRecognition — auto-fill input on result
    On hover: scale(1.05), glow

  SEND BUTTON:
    44×44 circle, background: linear-gradient(135deg, #16a34a, #15803d)
    Icon: Lucide "Send" in white, rotated -15deg
    box-shadow: 0 4px 16px rgba(22,163,74,0.4)
    HOVER: scale(1.06), brighter gradient, stronger glow
    CLICK: scale(0.93) → scale(1.0) spring bounce
    DISABLED: opacity 0.35, no hover effects

CAPTION: "Powered by Claude AI • Your data is private" — 10px, #4b7a5e, centered below

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏳  LOADING STATE (Premium Animation)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Replace "Thinking..." with this inside a bot bubble:

WHEAT GRAIN LOADER:
  Three emoji-style wheat grain SVG icons (🌾 style, 16×16 each)
  Bouncing sequentially: @keyframes grain-bounce (translateY -8px → 0)
  animation-delay: 0ms, 150ms, 300ms per grain — gives a wave effect

TYPEWRITER TEXT:
  Cycling through messages with a typewriter @keyframes:
  "Checking your eligibility..." → "Searching 50+ schemes..." →
  "Preparing your guidance..." — each appears letter by letter using
  CSS steps() timing function with border-right blinking cursor

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🗺️  MAP COMPONENT (Stunning)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Wrap React Leaflet map in a glassmorphism card:
  Background: rgba(255,255,255,0.04), border: 1px solid rgba(74,222,128,0.2)
  border-radius: 16px, overflow: hidden, box-shadow: var(--glow-green)

Header strip inside card:
  "📍 Nearest Government Offices" — Plus Jakarta Sans 600, 14px, #f0fdf4
  Small badge: "Live Map" with pulsing green dot

TILE LAYER: Use CartoDB Dark Matter tiles:
  https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png

CUSTOM MARKERS: Create green glowing circular markers (divIcon) with
  CSS box-shadow: 0 0 12px rgba(74,222,128,0.8) — each marker shows
  the office type (Tehsil, CSC, Block) as a tooltip on hover

OFFICE CHIPS (horizontal scroll below map):
  Each office as a small chip: icon + name + distance
  Amber color for selected chip, green glow

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱  MOBILE RESPONSIVE (< 768px)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Sidebar: hidden by default, slides up from bottom as a drawer
  Backdrop: rgba(0,0,0,0.6) overlay, tap to close
  Drawer height: 70vh, border-radius 20px 20px 0 0, drag handle bar at top
  Framer Motion: y:100%→0 spring animation

- FAB Button (floating): "📄" icon, 52×52 circle, bottom-right, above input area
  background: linear-gradient(135deg,#16a34a,#4ade80)
  box-shadow: 0 8px 24px rgba(22,163,74,0.5)
  Framer Motion: whileHover scale(1.08), whileTap scale(0.94)

- Header: simplified — just logo text + language toggle, no tagline
- Chat bubbles: max-width 88%
- Input: safe-area-inset-bottom padding

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔌  API INTEGRATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Endpoint: POST http://127.0.0.1:8000/ask

Request body:
{
  "message": "string",
  "farmer_docs_available": ["Aadhaar Card", "Land Record"],
  "farmer_location": "Indore, Madhya Pradesh"
}

Response shape to handle:
{
  "final_response": "string (markdown-like text)",
  "eligible_schemes": [
    {
      "name": "PM-KISAN",
      "benefit": "₹6,000/year",
      "reason": "You own land < 2 hectares",
      "apply_url": "https://..."
    }
  ],
  "missing_docs": ["Income Certificate", "Caste Certificate"],
  "doc_guidance": {
    "Income Certificate": {
      "online": { "portal": "https://...", "steps": ["..."] },
      "offline": { "office": "Tehsil Office", "address": "..." }
    }
  },
  "nearby_offices": [
    { "name": "Tehsil Office", "lat": 22.71, "lng": 75.86, "type": "Tehsil" }
  ]
}

In src/services/api.js, use axios with try/catch. Export an askQuestion function.
Show loading state in chat while awaiting. On error, show a friendly error bot bubble.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨  MICRO-INTERACTIONS & POLISH (Judge WOW factors)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. CURSOR GLOW: A 500px radial gradient (#4ade80, 5% opacity) follows mouse
   with 600ms lag via requestAnimationFrame — makes the app feel alive

2. SCROLL REVEAL: Messages auto-scroll to bottom with smooth behavior on
   every new message. useEffect on messages array length.

3. STAGGER ENTRANCE: Welcome feature cards animate in with 120ms stagger
   using Framer Motion staggerChildren. Each card: y:40→0, opacity:0→1.

4. SCHEME SHIMMER: On hover, scheme cards show a CSS shimmer sweep
   (rgba(255,255,255,0.06) gradient sweeping left→right in 600ms)

5. SEND FEEDBACK: Send button does scale(0.93)→scale(1.0) spring on click.
   Input clears with a brief flash effect on the border.

6. CHIP SPRING: Document chips in sidebar use Framer Motion spring
   (stiffness:400, damping:17) on both select and deselect.

7. SUGGESTED PILL HOVER: Each suggested question pill does y:-2px on hover
   with a faint green left border appearing.

8. SMOOTH LANGUAGE SWITCH: When language toggles EN↔हि, all UI text
   transitions with a brief opacity 0→1 over 200ms (CSS transition on a
   wrapper data attribute).

9. HEADER SCROLL EFFECT: On scroll > 20px, header background darkens
   slightly and border becomes more visible (JS scroll listener + CSS class).

10. EMPTY STATE PULSE: When no documents are selected, a subtle amber
    warning pill appears in sidebar: "Select documents for accurate results"
    with a gentle pulse animation.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐  MULTILINGUAL SUPPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Store all UI strings in src/utils/constants.js in both EN and HI:
  { header: { title: { en: "Farmer Copilot", hi: "किसान सहायक" }, ... } }
- Use a single `lang` state in App.jsx, pass down as prop
- Every visible text string in the app must support both languages
- Do NOT break any API or state logic when switching language

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚡  PERFORMANCE & CODE QUALITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Use React.memo() on MessageBubble, SchemeCard, DocChecklist to prevent re-renders
- useCallback on event handlers passed as props
- Lazy load MapComponent (React.lazy + Suspense) since Leaflet is heavy
- All Framer Motion variants defined outside components (no re-creation on render)
- CSS animations prefer transform/opacity only (GPU composited, no layout thrash)
- Clean, well-commented code with JSDoc on each component
- Proper prop-types or TypeScript-style comments

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝  DELIVERY INSTRUCTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. First show the complete folder structure with all file paths
2. Then provide EVERY file completely — no placeholders, no "add your code here"
3. Every component must be complete and production-ready
4. index.css must include: Google Font imports, :root CSS variables, global
   resets, custom scrollbar (dark, thin, green thumb), particle keyframes,
   shimmer keyframes, grain-bounce keyframes, typewriter keyframes,
   mic-pulse keyframes, float keyframes
5. tailwind.config.js must extend with the custom color palette above
6. The app must run with: npm install && npm run dev — zero errors

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🏆  FINAL STANDARD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The final product must look and feel like it belongs alongside Linear.app,
Vercel Dashboard, and Notion in design quality — but deeply rooted in Indian
agriculture with warmth, trust, and cultural pride. When a judge opens this app,
they should immediately feel: "This is not a hackathon project. This is a real product."

Every pixel must be intentional. Every animation must have purpose. Every color
must tell the story of Indian farmland at dusk — rich, dark, alive with hope.