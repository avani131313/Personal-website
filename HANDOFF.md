# Handoff: Avani's website

Last updated: 31 December 2026. Written for the next AI coding assistant.

**Read this first**

- Step 1 of 6 is built and working. Do not rebuild it. Continue from [Exact next steps](#exact-next-steps).
- The look is a realistic night-time control room. Do not restyle it, and do not replace it with a flat page or cartoon-like 3D.
- Work one step at a time. Stop after each step so Avani can review it.
- Avani still has to approve the look of step 1. Ask her before starting step 2.

---

## 1. Concept and design vision

One realistic, cinematic 3D AI control room that visitors go inside. Within 10 seconds, a visitor should understand that Avani builds machine learning products, remember the site, and reach a project in one click.

**The scene:** night, seen from just behind a desk. Four large curved screens show the four project worlds. A glowing AVANI sign hangs on a brushed metal wall. On the desk are a full keyboard with seven highlighted keys, two small monitors, a mug, a notebook, a pen and a mouse.

**The idea that ties it together:** the site behaves like a live object detector, because Avani works on computer vision. Clickable things get a thin cyan box and a label, such as "RateRace 0.99". Clicking a screen flies the camera through the glass into that project's world.

**Look**

| Rule | Detail |
|---|---|
| Colours | Near-black navy `#05080d`, cyan `#6fdcff` for detection, warm amber `#ffa64d` for contrast |
| Never use | Purple gradients, rainbow neon, low-poly or toy-like objects |
| Materials | Brushed dark metal, glass, wood, polished marble with soft reflections, light haze |
| Light | The screens should feel like the main light source and spill colour onto the desk |
| Font | Inter Tight |
| Text style | Plain and specific. No filler such as "passionate developer", and no skill percentage bars |

**People:** never use 3D character models. Show people only as realistic video or images on screens, behind glass, or as layers with depth. Avani supplies or approves all footage.

---

## 2. Technology and architecture

| Tool | Version | Used for |
|---|---|---|
| React, React DOM | 19.3 | Page and components |
| Vite | 8.4 | Development server and build |
| TypeScript | 7.1 | Types (strict mode) |
| Three.js | 0.187.0 | 3D engine |
| @react-three/fiber | 9.8 | Three.js written as React components |
| @react-three/drei | 10.7 | Ready-made 3D helpers |
| @react-three/postprocessing, postprocessing | 3.2, 6.39 | Bloom, vignette, grain, smooth edges |
| GSAP | 3.15 | Timed animations |
| Playwright | 1.66 | Browser tests |

**Version limits**

- Keep `three` below 0.188. `postprocessing` 6.39.6 does not support newer versions.
- Keep `react` and `react-dom` below 19.4. `@react-three/fiber` 9.8 needs that.

**How it fits together**

1. `index.html` loads `src/main.tsx`, which shows `src/App.tsx`.
2. `App.tsx` shows Avani's name and line as normal HTML straight away.
3. `App.tsx` then loads the 3D room as a separate download with `lazy()`.
4. `RoomCanvas.tsx` creates the 3D canvas, and `ControlRoom.tsx` puts the scene together.
5. `roomPower.ts` holds numbers from 0 (off) to 1 (on). GSAP changes them, and the 3D components read them on every frame. This avoids re-rendering React 60 times a second.

6. `address.ts` gives each world its own address. The real site uses paths such as `/clinicquick`. A build made with `--base ./` (the shared preview) uses `#clinicquick`, because that page can't change its path.
7. `roomView.ts` holds where the camera is: `place` (0 is the whole room, 1 to 4 are the screens) and `flight` (0 in the room, 1 inside a screen). `CameraMoves.tsx` reads it on every frame.
8. `World.tsx` is one layout for all four worlds. Each project's words live in their own file, such as `src/worlds/clinicquick.ts`.

**Download sizes (compressed):** the first page is about 71 KB of code plus the font. The 3D room (477 KB) and the worlds (7 KB plus pictures) load only when needed. A direct link to a world never loads the 3D room. Do not import `three` or `gsap` in `App.tsx`, `RoomControls.tsx`, `DetectionBox.tsx` or `roomView.ts`, or they join the first download.

There is no backend, database or environment variable.

---

## 3. Folder structure

```text
avani-website/
  HANDOFF.md               This file
  README.md                Short setup notes
  index.html               Page title, description and icon
  package.json             Libraries and commands
  playwright.config.ts     Test settings
  tsconfig.json            TypeScript settings
  vite.config.ts           Vite settings
  vercel.json              Makes direct links work on Vercel
  public/
    favicon.svg
    screens/               Pictures on the four wall screens (the middle of each world photo)
      clinicquick.webp
      raterace.webp
      counsel.webp
      parkplus.webp
    worlds/                Full-size world photos and demo pictures
  src/
    projects.ts            The four project names, addresses and one-line texts
    address.ts             Page addresses, links inside the site and goHome()
    SiteLinks.tsx          The menu: Home and the four projects
    main.tsx               Starts React and loads the font
    App.tsx                Switches between the room and a world
    styles/site.css        Room CSS and colour variables
    styles/world.css       CSS for the four worlds
    worlds/
      World.tsx            The shared world layout
      worldTypes.ts        What each world must contain
      clinicquick.ts, raterace.ts, counsel.ts, parkplus.ts
    room/
      RoomCanvas.tsx       The canvas and starting camera
      ControlRoom.tsx      Puts the scene together
      roomSettings.ts      Colours, camera, sizes and positions
      roomPower.ts         On/off values and the opening animation
      ProjectScreens.tsx   Four large curved screens
      Keyboard.tsx         The 3D keyboard
      keyboardKeys.ts      Every key: names, sizes and links
      AmbientScreens.tsx   Two small desk monitors
      Desk.tsx             Desk, pad, mug, notebook, pen and mouse
      Architecture.tsx     Floor, walls, columns, sign and haze
      Lighting.tsx         Lights and reflections
      roomView.ts          Where the camera is
      flight.ts            Flying into and out of a screen
      CameraMoves.tsx      Moves the camera every frame
      RoomControls.tsx     Scroll, drag, arrow keys, project links and arrows
      Detection.tsx        Works out where the cyan box goes
      DetectionBox.tsx     The box itself (HTML)
      Effects.tsx          Bloom, vignette, grain and smoothing
      textures.ts          Wood, marble, metal and other patterns, drawn in code
  tests/
    room.spec.ts           Two tests for the room
    worlds.spec.ts         Nine tests for the worlds, moving around and Home
```

---

## 4. Completed

- The room: desk, curved screens, wall sign, marble floor, columns, haze and lighting.
- The opening animation, which any click or key press skips.
- Slight camera drift with the mouse.
- Moving along the screens by scroll, drag, swipe, arrow keys or the arrow buttons.
- Detection boxes on the screens and on the four link keys.
- Flying into a screen, and coming back out of the same one. The browser's back button works.
- All four worlds, each with a demo picture, an engineering log, steps, results, limits and links.
- Direct links: `/clinicquick`, `/raterace`, `/counsel`, `/parkplus`.
- If the 3D fails, the project links still work.
- A Home button in the room and in every world, at every window size. Avani's name goes home too. Home always shows the whole room.
- A lighter version of the room for slow computers: no glow, no floor reflections, fewer pixels.
- Name and line in HTML, shown before the 3D loads.
- A normal full keyboard with seven highlighted keys. LinkedIn, GitHub, Devpost and Email are the back row. About me, Résumé (the space bar) and Contact are the front row.
- LinkedIn, GitHub, Devpost and Email keys, set up to open their links.
- Reduced motion support for the opening, the camera and the small monitors.
- Eleven Playwright tests, all passing on 31 December 2026.
- Code is on GitHub: https://github.com/avani131313/Personal-website (branch `main`). The worlds may still need to be committed.

---

## 5. Incomplete, in priority order

1. **Avani's review of the worlds:** the words, the generated photos and who did what in each log.
2. **Keyboard panels and small monitors** (step 5): About me, Résumé, Contact, the LinkedIn reach monitor and the key click sound.
3. **Quick view, phone version, accessibility, speed, link preview and Vercel** (step 6).

**Never cut step 6.**

### What each world needs

Every world has its own lighting, a large display with the project demo, short text and a clear way back.

| World | Address | Setting | Approved facts |
|---|---|---|---|
| ClinicQuick | `/clinicquick` | Modern hospital with nurses and doctors | AI symptom intake that gives clinics a summary report. 1st Runner-up, PointClickCare Challenge, Hack the Valley 11. |
| RateRace | `/raterace` | Live auction hall | Providers bid to deliver the most money to your family. 1st place and $5,000, Velocity x Stellar hackathon. |
| Counsel | `/counsel` | Courtroom | An AI refund and dispute agent for PayPal merchants. The code decides every amount; the AI only does the talking. |
| Park+ | `/parkplus` | Parking garage with cars being detected | Vehicle orientation and number plate detection, trained on 454,685 labelled images. The 7-class model reached 0.937 mAP@0.5. |

### Small desk monitors

- **Left:** LinkedIn reach: "[1,200] followers" and "posts reaching [8-13k] impressions". Ask Avani for the current numbers first.
- **Right:** a second way to open About me.

### About me

Cover what she is working on, what she wants to build next, and her interest in the product side of AI. Do not use a Dubai or Canada theme.

### Needed from Avani

- Résumé PDF.
- Approval of the four world photos. They are AI-generated: the hospital, auction hall and garage with Gamma, the courtroom with Canva.
- A check of the "My work" and "With the team" labels in every engineering log.
- Working live demos. On 31 December 2026 RateRace said "This deployment is temporarily paused", and the ClinicQuick demo sign-in stayed on "Signing in". Neither is linked until it works. The Counsel code repository is private, so it is not linked either.
- Current LinkedIn numbers.
- About me text, or approval of a draft.
- What Contact should show besides email, for example a phone number. Do not add a phone number without asking.
- Where her work experience should appear. She first wanted an Experience key, but it is not in her final keyboard picture. One option is a section inside About me.

Never invent facts, numbers, testimonials or company logos. Ask her instead.

---

## 6. Design decisions and why

| Decision | Reason |
|---|---|
| One control room, not separate pages | Avani wants one memorable object that visitors go deeper into |
| Realistic look | Earlier toy-like versions felt "Minecrafty" to her and did not say "tech" |
| Detection boxes as the main interaction | They link the site to her machine learning work |
| Boxes only on clickable things | A box should always mean "you can open this" |
| No 3D people | They would look like game characters. Video and photos look real |
| A normal full keyboard with seven highlighted keys | Avani asked for this. It looks real, and the glowing keys show what can be clicked. Keep the order from her concept picture |
| Résumé is the space bar and glows most | It is the most important key. Cyan replaces the blue-violet in her picture, to match the room |
| Projects are the screens, not a key | The four screens already lead to them |
| Name and line are HTML | They show before the 3D and work if the 3D fails |
| Surface patterns drawn in code | No large texture files to download |
| Worlds are real photos with HTML on top, not 3D rooms | They look real, load fast, can be read by everyone and by search engines |
| The wall screen and its world use the same photo | The camera can fly in and the page takes over without a visible cut |
| The engineering log comes before "How it works" | Recruiters want to see problems, decisions and trade-offs |
| Every log entry says "My work" or "With the team" | It is honest about team projects and makes Avani's part clear |
| The log uses words from the room: Note, Lot, Exhibit, Bay | A small link to each theme without extra decoration |
| All four screens fit in the main view | The outer screens turn only 18 degrees and the camera sits further back, so ClinicQuick and Park+ are not cut off |
| Key labels are drawn 1.5 times taller | The keys are seen at a low angle, so this makes the letters look normal |
| Almost no animation inside a world | Avani asked for this. The photo settles once, and the text stays still |
| Simple code and plain names | Avani is learning from this code and wants to follow it |

---

## 7. What each component does

| File | Responsibility | Good to know |
|---|---|---|
| `App.tsx` | Switches between the room and a world | The 3D room is inside `aria-hidden`. The project links beside it can be reached with Tab. The keyboard keys can't yet |
| `roomSettings.ts` | One place to tune the look | Change camera, screen and colour values here first |
| `roomPower.ts` | Opening animation | `switchOnRoom()` returns a clean-up function |
| `ProjectScreens.tsx` | The four screens and the light they give off | `bend()` makes the curve. Each screen is its own group, which is a good place for hover and click |
| `Keyboard.tsx` | Draws and animates the keys | `HighlightedKey` can be clicked. `PlainKey` is decoration only. Keys with a `panel` move but do nothing on click yet |
| `keyboardKeys.ts` | Key names, sizes and links | To change a key, edit only this file |
| `AmbientScreens.tsx` | Small monitors | Moving lines are decoration and show no data |
| `Desk.tsx` | Desk and objects | Includes `<Keyboard />` |
| `Architecture.tsx` | Everything behind the desk | Built small, then enlarged by `backWall` in `roomSettings.ts` |
| `Lighting.tsx` | Lights and reflections | `Environment` is only seen in reflections |
| `CameraMoves.tsx` | Moves the camera every frame | The only file that touches the camera. Everything else changes `roomView` |
| `RoomControls.tsx` | Moving along the screens | One scroll moves one screen, then settles |
| `Detection.tsx` | Finds the thing's position in the window | Add a new clickable thing with `startDetecting` and `stopDetecting` |
| `World.tsx` | The layout of a world | To change words, edit the project's own file instead |
| `Effects.tsx` | Final image effects | Keep `ToneMapping` here, after `Bloom` |

---

## 8. Animation and interaction

**Built**

| What | Behaviour |
|---|---|
| Opening | Screens switch on left to right from 0.3s, 0.45s apart, 0.55s each. The rest of the room fades in from 1.5s to 2.9s |
| Skip | Any click or key press finishes the opening |
| Camera | Leans up to 0.16 sideways and 0.07 up or down with the mouse, plus a very slow "breathing" movement |
| Highlighted key hover | Dips slightly, glows brighter. The hand cursor shows only on keys with a link |
| Key press | Moves down 0.02, then springs back |
| Key click | Opens the link in a new tab. Email opens the mail app |
| Reduced motion | Opening jumps to the end, the camera stays still and the monitor lines stop |
| Moving along | Scroll, drag, swipe, arrow keys or buttons. The camera settles in front of the nearest screen |
| Detection box | Snaps round a hovered screen or link key, or the screen you stopped at. On touch it cycles in the whole-room view |
| Going inside | The camera flies in for 1.35 seconds, then the page fades to the world and the photo widens |
| Home | The Home button, Avani's name or Escape. From a world, the camera pulls back to the whole room in 1.1 seconds |
| Browser back | Returns to the screen the visitor came from |
| AVANI sign | Fades out when the camera looks at one screen, so half a word never shows |
| Reduced motion inside | A short fade instead of the flight |

**Planned**

- A soft key click sound, off by default.

---

## 9. Known problems and limits

- **Three keys do nothing yet:** About me, Résumé and Contact.
- **Speed is untested on real devices:** checks so far used still pictures from a computer without a graphics card. Test on Avani's MacBook Air and a phone.
- **Speed safeguard:** `RoomCanvas.tsx` switches to the lighter room if it runs below 40 frames a second. If it switches too often on normal laptops, change `bounds` there.
- **Phones:** the room shows one screen at a time and the worlds fit, but this was checked only in a simulated phone.
- **Accessibility:** keyboard and screen reader users can reach the projects, but not the 3D keyboard keys yet.
- **Videos in the shared preview:** they open on YouTube, because the preview can't show other sites inside it. On the real site they play in place.
- **No link preview image yet.**
- **The keyboard test clicks a fixed position:** `(524, 527)` in a 1400 x 790 window. Update it if the camera or keyboard moves.

---

## 10. Setup, testing and deployment

**Setup**

```bash
git clone https://github.com/avani131313/Personal-website.git
cd Personal-website
npm install
npm run dev
```

Open http://localhost:5173. Avani's own copy is at `/Users/avani/projects/avani-website`.

**Testing**

```bash
npm run build
npm test
```

The tests use Google Chrome, so it must be installed. They start the finished build on port 4173. If something is already running on that port, the tests use it, so run `npm run build` first.

After any visual change, also take a screenshot at 1400 x 790 and 390 x 780, and look at it.

**Deployment (not done yet)**

1. In Vercel, import the GitHub repository.
2. Vercel should detect Vite. The build command is `npm run build` and the output folder is `dist`.
3. `vercel.json` is already there. It makes direct links such as `/clinicquick` work.

No environment variables are needed. Never commit keys or passwords.

---

## 11. Exact next steps

1. Get Avani's review of the four worlds. Change words in `src/worlds/`.
2. Build step 5: the About me, Résumé and Contact panels, then the LinkedIn reach monitor, then the key sound. Put the key links in the HTML too, so Tab can reach them.
3. Build step 6: the Quick view page (it can reuse the content files in `src/worlds/`), the phone check, the link preview picture, then Vercel.
4. Run the build and tests, look at the screenshots, and stop for her review after each step.

**How Avani likes to work:** after each step, briefly say which tools you used, what you did and what she should do next. Always give full file paths. Keep explanations short.
