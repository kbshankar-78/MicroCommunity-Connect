# MCConnect — Micro-Community Video, India GPS Map & Creator Studio

**MCConnect** is an anti-algorithm platform preserving India's grassroots micro-communities and regional folk heritage. It empowers folk storytellers, threshold kolam artists, urban sketchers, and niche hobbyists to share their craft without mainstream algorithmic distortion.
Discover local art guilds on an interactive India GPS map, honor creators with "Interested" badges, rate performances, or launch and manage your own guild in Community Studio.

## Color System
- **Warm Alabaster Cream (`#f8f5e9`)** — Distraction-free canvas
- **Soft Meadow Sage (`#9dc08b`)** — Cards and borders
- **White (`#ffffff`)** — India map surface, with state and district boundary lines
- **Deep Forest Emerald (`#3a7d44`)** — Primary navigation, headers, Studio accents
- **Vibrant Terracotta (`#df6d14`)** — "Interested" honor buttons, active GPS pins & badges

## Core Features
1. **Stage 1 — Email & User ID Authentication:** Sign in with pre-configured demo credentials or register a new profile.
2. **Stage 2 — Algorithm-Free YouTube-Style Video Feed:** Watch both **Landscape (16:9)** and **Portrait (9:16)** community videos with search, category filters, star ratings, and live comments.
3. **Stage 3 — "Interested" Honor System & "Your Interests" Hub:** Honor deserving micro-communities (e.g., authentic Villupattu artists) and follow their work in a dedicated space.
4. **Stage 4 — Interactive India GPS Map:** Click the top-left **Globe** icon to view state/UT boundaries and zoom to district boundaries, detect live GPS, filter by state, and click a community pin to open its channel.
5. **Community Head Mode & Studio:** Open the top-right account menu -> **Create Your Community**. Confirm the location with a map pin or GPS; the app derives its state and district. Upload portrait/landscape videos and manage community activity in **Community Studio**.

### Map boundary data
The map uses 36 state/UT boundaries and 735 district boundaries from geoBoundaries. State/UT data is from 2011 (CC BY 2.5 IN); district data is from 2021 (ODbL 1.0). District/state coverage reflects those source vintages and may not include later administrative changes. Live GPS availability and accuracy depend on the browser, device, and location signal.

## Quick Start (Antigravity / VS Code / Local)
```bash
npm install
npm run dev
```
*(Optional)* Copy `.env.example` to `.env` and add your Supabase credentials to connect live cloud Auth & Postgres; otherwise MCConnect runs seamlessly with built-in local persistence.
