# MCConnect — Preserving the Lost Voice of Micro-Communities

**MCConnect** is an anti-algorithm media and discovery platform built to preserve and amplify India's grassroots micro-communities, regional folk performers, traditional craft guilds, and niche hobbyists. Unlike mainstream platforms driven by viral trends and engagement algorithms, MCConnect gives every cultural collective equal visibility through chronological video discovery, an **“Interested”** honor system, an interactive **India GPS Map**, and a full **Community Manager Studio**.

---

## Table of Contents
- [Key Features](#key-features)
- [Design System & Color Palette](#design-system--color-palette)
- [Technical Stack](#technical-stack)
- [Project Structure](#project-structure)
- [Application Workflow](#application-workflow)
- [Installation & Local Setup](#installation--local-setup)
- [Supabase Cloud Configuration (Optional)](#supabase-cloud-configuration-optional)

---

## Key Features

1. **Email & Custom User ID Authentication (`LoginPage.jsx`)**
   - Supports Email ID, custom `@user_id` handle, and password sign-in alongside instant new account creation.
   - Includes a pre-configured demo account (`demo.MCConnect@mcconnect.in` / `MCConnect@2026`) for immediate testing.
2. **Algorithm-Free Video Feed (`App.jsx` & `VideoPlayerModal.jsx`)**
   - Clean, YouTube-inspired viewing interface supporting both **Portrait** and **Landscape** community videos without algorithmic ranking bias.
   - Features category filtering, keyword/location search, an interactive theater modal with acoustic preview, star ratings, and threaded audience comments.
3. **“Interested” Honor System & “Your Interests” Hub**
   - Replaces vanity likes with an **Interested** badge so audiences can genuinely honor standout local artists (such as regional *Villupattu* storytellers or threshold *Kolam* guilds).
   - Automatically curates all honored communities into a dedicated **Your Interests** collection.
4. **Interactive India GPS Map (`IndiaMapView.jsx`)**
   - Accessible via the top-left **Globe** icon in the navigation bar.
   - Allows users to zoom and pan across India, detect live device GPS coordinates, simulate Indian cities, filter communities by state, calculate real-time distances in kilometers, and click any pinned guild to open its full channel and video library.
5. **Community Head Mode & Creator Studio (`CreateCommunityModal.jsx` & `CommunityStudioView.jsx`)**
   - Accessible from the top-right **3-Bars (`☰`)** menu drawer (`RightMenuDrawer.jsx`).
   - Any audience member can launch their own guild via **Create Your Community** (with description, member roles, contact info, text address, and GPS coordinates), upload both **Portrait** and **Landscape** videos, reply to audience comments, and monitor analytics (Total Interested Honors, Views, Average Rating, Best Rated vs. Least Rated performances) inside **Community Studio**.
6. **Media Platform Settings**
   - Built-in playback and privacy preferences including video streaming quality (`1080p HD`, `Lossless`, `480p Data Saver`), regional subtitles (`Tamil + English`, `Original Native`), autoplay toggle, mobile data saver mode, and GPS meetup alerts.
7.**Map boundary data**
  -The map uses 36 state/UT boundaries and 735 district boundaries from geoBoundaries. State/UT data is from 2011 (CC BY 2.5 IN); district data is from 2021 (ODbL 1.0). District/state coverage reflects those source vintages and may not include later administrative changes. Live GPS availability and accuracy depend on the browser, device, and location signal.

---

## Design System & Color Palette

Crafted with a warm, distraction-free botanical palette tailored for cultural storytelling:

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | Warm Alabaster Cream | `#f8f5e9` | Main reading and viewing background |
| **Surface & Map Land** | Soft Meadow Sage | `#9dc08b` | Card borders, subtle badges, India map landmass |
| **Primary Brand** | Deep Forest Emerald | `#3a7d44` | Top navigation bar, primary buttons, Studio headers |
| **Action & Honor Accent** | Vibrant Terracotta | `#df6d14` | **“Interested”** honor buttons, active GPS pins, CTAs |

* **Typography:** `Fraunces` (editorial display headings) paired with `Plus Jakarta Sans` (clean UI and body copy).

---

## Technical Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 (`react`, `react-dom`) | Component-based UI architecture and reactive state management |
| **Styling & Design** | TailwindCSS 3.4 + PostCSS | Utility-first responsive layout with custom botanical theme tokens |
| **Icons & Visuals** | Lucide React + Custom SVG | Crisp media controls, navigation icons, and interactive India SVG projection |
| **Backend & Auth** | Supabase (`@supabase/supabase-js`) | PostgreSQL database schema, user authentication, and cloud storage readiness |
| **Local Persistence** | Browser `localStorage` Engine | Zero-config offline/sandbox state persistence for users, communities, videos, ratings, and comments |
| **Build Tooling** | Vite 6 (`@vitejs/plugin-react`) | Fast hot-module replacement (HMR) dev server and optimized production bundling |

---

## Project Structure

```text
MCConnect/
├── .env.example                        # Template for Supabase URL and Anon Key
├── .gitignore                          # Git exclusions (node_modules, dist, .env)
├── index.html                          # Root HTML entry point with Google Fonts
├── package.json                        # Project dependencies and npm scripts
├── postcss.config.js                   # PostCSS configuration for TailwindCSS
├── tailwind.config.js                  # Custom color palette and font definitions
├── vite.config.js                      # Vite development server and build config
├── README.md                           # Project documentation
├── supabase/
│   └── schema.sql                      # PostgreSQL tables for profiles, communities, videos, interests & comments
└── src/
    ├── main.jsx                        # React DOM root mount
    ├── index.css                       # Global Tailwind directives and custom scrollbars
    ├── App.jsx                         # Main shell, top bar, routing tabs, and global state engine
    ├── lib/
    │   └── supabase.js                 # Supabase client initialization and environment detection
    ├── data/
    │   └── seedData.js                 # Demo user credentials, Indian city coordinates, seed guilds & videos
    └── components/
        ├── LoginPage.jsx               # Stage 1: Email, User ID & Password Sign-In / Sign-Up screen
        ├── VideoVisualCanvas.jsx       # Video thumbnail & interactive visual stage for Portrait/Landscape items
        ├── IndiaMapView.jsx            # Stage 4: Zoomable India SVG map, live GPS lock & distance calculator
        ├── CommunityChannelView.jsx    # Public guild channel page with format filters and contact details
        ├── VideoPlayerModal.jsx        # Theater video player with acoustic preview, star ratings & comments
        ├── CreateCommunityModal.jsx    # Form modal to register a new micro-community with text + GPS location
        ├── CommunityStudioView.jsx     # Creator dashboard: stats, Best/Least Rated videos, upload & comment replies
        └── RightMenuDrawer.jsx         # Top-right 3-Bars drawer: Account, Create Community, Studio & Settings
```

---

## Application Workflow

```text
[Stage 1: Login Page]
   │  Sign in with Email, @user_id & Password (or 1-click Demo Fill)
   ▼
[Stage 2: Algorithm-Free Explore Feed] ◄──────────────────────────┐
   │  Browse Portrait & Landscape videos equally                  │
   │  Watch in Theater Player, Rate (1–5 ★) & Comment             │
   ├──► [Stage 3: "Interested" Honor & Your Interests Hub]        │
   │       Mark deserving guilds as "Interested" to save & honor  │
   │                                                              │
   ├──► [Stage 4: Top-Left Globe 🌐 -> Interactive India GPS Map]  │
   │       Zoom regions, lock GPS, click pins -> Open Channel ────┘
   │
   └──► [Stage 5: Top-Right 3-Bars ☰ -> Account & Creator Studio]
           ├── Adjust Media Platform Settings (Quality, Subtitles, Data Saver)
           └── Click "Create Your Community" (Text + GPS Location)
                  └── Become Community Head -> Upload Videos & View Studio Analytics
```

1. **Onboarding & Authentication:** Users sign in with their email and custom handle or register a new profile.
2. **Common Audience Discovery:** Logged-in users land on an unbiased chronological feed displaying both Portrait and Landscape community uploads across regional folk music, traditional geometry, urban sketching, ecology, and oral poetry.
3. **Honoring & Curating:** Clicking **Interested** on any video or map pin increments the guild's honor count and adds it to **Your Interests**.
4. **Geographic Exploration:** Clicking the top-left **Globe** symbol opens the **India GPS Map**, enabling users to zoom into specific states, compute distances from their live or simulated city coordinates, and inspect local community channels.
5. **Creator Transition & Management:** Opening the top-right **3-Bars** menu allows any user to create a community, publish new Portrait or Landscape videos, reply to audience reflections, and track performance metrics in **Community Studio**.

---

## Installation & Local Setup

### Prerequisites
- **Node.js** (v18 or higher) and **npm** installed on your machine.

### Steps
1. **Clone the repository and enter the project folder:**
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/MCConnect.git
   cd MCConnect
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
   > **Windows PowerShell Note:** If PowerShell blocks `npm.ps1` due to script execution policies, run `npm.cmd install` and `npm.cmd run dev` (or enable scripts via `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`).
3. **Start the development server:**
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser and click **Enter MCConnect Platform** using the pre-filled demo credentials.

---

## Supabase Cloud Configuration (Optional)

MCConnect runs out of the box using its built-in local persistence engine. To connect a live **Supabase** backend:

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard and run the schema inside `supabase/schema.sql`.
3. Duplicate `.env.example` as `.env` in the root directory and add your project credentials:
   ```env
   VITE_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
4. Restart the dev server (`npm run dev`).
