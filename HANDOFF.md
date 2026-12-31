# Handoff: Avani's website

For anyone, or any AI assistant, who continues this project. Updated 31 December 2026.

**Rule: do not rebuild finished work or change the design direction.** Extend what is here.

---

## 1. The idea

A realistic, night-time control room seen from behind a desk. Founders, engineers and recruiters reach it from cold messages. Within 10 seconds they should understand that Avani builds machine learning products.

- **Main wall:** five live screens: About me, Experience, Projects, Skills, Certifications. Each shows moving content, its name, one line and an arrow.
- **Projects wall:** the Projects screen leads to a second wall with one screen per project, playing recordings of the real apps.
- **Worlds:** each project screen leads into a 3D place (hospital, auction hall, courtroom, car park). The demo plays on a big screen, a keyboard in front shows the tech stack and links, and the engineering log slides in from the side.

### Look

| Part | Decision |
|---|---|
| Colours | Near-black navy `#05080d`, cyan `#6fdcff` for detection, amber `#ffb35c` for contrast |
| Font | Geist, everywhere: page, screens and keys |
| Keyboard | Dark graphite keys. Only keys that open something are light |
| Avoid | Purple gradients, neon rainbows, cartoon or low-poly objects, 3D people, skill percentage bars |
| Words | Short and plain. Recruiters do not read long pages. No filler such as "passionate developer" |

### Never

- Invent facts, numbers, testimonials or company logos. Ask Avani.
- Mention her year of study or graduation date.
- Add her phone number unless she asks.
- Commit keys or passwords.

---

## 2. How to add things

**A project**

1. Copy `src/content/projects/_template.ts`, rename it and fill it in.
2. Add `public/live/<slug>.mp4` (about 10 seconds, 1120 x 700, no sound) and `<slug>.webp`. Or set `hasClip` to `false`.
3. That is all. The file is found automatically, the wall makes room, and the address `/<slug>` works.

New projects can use the `studio` place. To build a new place, add a file in `src/worlds/places/`, add its name to `PlaceName` in `src/content/types.ts`, and add it to `places` in `src/worlds/WorldScene.tsx`.

**A main screen:** add it to `sections` in `src/content/walls.ts`, add its page to `pages` in `src/pages/SectionPage.tsx`, and draw its moving picture in `src/room/screenDrawings.ts`.

**The résumé:** put the PDF in `public/` and write its name in `resumeFile` in `src/content/profile.ts`. The Experience key on the desk then becomes a Résumé key.

---

## 3. Technology

React 19.3, Vite 8.4, TypeScript 7.1, Three.js 0.187.0, @react-three/fiber 9.8, drei 10.7, postprocessing 6.39, GSAP 3.15, Playwright 1.66.

- Keep `three` below 0.188 (`postprocessing` needs it).
- Keep `react` and `react-dom` below 19.4 (`@react-three/fiber` needs it).
- Do not import `three` or `gsap` in `App.tsx`, `RoomControls.tsx`, `DetectionBox.tsx` or `roomView.ts`. They would join the first download, which is about 75 KB now.

There is no backend, database or environment variable.

---

## 4. Files

```text
public/live/               Recordings (.mp4) and still pictures (.webp) of each project
src/
  App.tsx                  Decides what shows: a wall, a page or a world
  address.ts               Page addresses, links and goHome()
  SiteLinks.tsx            The menu
  HideIfBroken.tsx         Leaves out the 3D if it can't run
  content/                 ALL THE WORDS (see section 2)
  room/
    roomSettings.ts        Camera, sizes, and placeOnWall(), which arranges the screens
    roomView.ts            Where the camera is, and which wall is up
    roomPower.ts           Screens and lights switching on
    CameraMoves.tsx        The only file that moves the room's camera
    flight.ts              Flying into and out of a screen
    WallScreens.tsx        The screens: shape, click, light
    screenDrawings.ts      What each screen shows, redrawn 15 times a second
    liveClips.ts           Loads each recording once and shares it
    Keyboard.tsx           Draws any keyboard from a list of keys
    keyboardKeys.ts        The desk keyboard, and the one each project gets
    AmbientScreens.tsx     The two small desk monitors: LinkedIn and Email
    RoomControls.tsx       Scroll, drag, arrow keys and buttons
    Detection.tsx          Works out where the cyan box goes
    DetectionBox.tsx       The box itself (HTML)
    Architecture, Lighting, Desk, Effects, textures
  worlds/
    World.tsx              Words and buttons over the 3D place
    WorldScene.tsx         Camera, big screen, console and keyboard
    EngineeringLog.tsx     The side panel
    parts.tsx              Building blocks: Box, Pole, Curtain, LightPanel, SpotAt
    places/                Hospital, Auction, Courtroom, Garage, Studio
  pages/SectionPage.tsx    About me, Experience, Skills, Certifications
  styles/                  site.css, world.css, section.css
tests/                     14 browser tests
vercel.json                Makes direct links work on Vercel
```

---

## 5. Decisions and why

| Decision | Reason |
|---|---|
| Five main screens with projects one level inside | Matches what strong student portfolios have (About, Experience, Projects, Skills) |
| Screens show the real apps | Avani wants them real and moving, not stock or AI pictures |
| Recordings, not live websites in frames | They always work, load fast, and do not depend on a sleeping server |
| Worlds are 3D places, not web pages | She wants to feel inside the place, with the demo on a screen in it |
| Very little text in a world | Recruiters want the demo and the links |
| The log is a side panel, one entry open at a time | It is there for those who want it and out of the way for others |
| Each log entry says "My work" or "With the team" | Honest about team projects, and clear about her part |
| Light keys always open something | Visitors can see at once what to press |

---

## 6. Where the recordings come from

- **ClinicQuick:** its real code, run on a computer with its own demo patients. All patient data is synthetic. No AI key was used, so the assistant asks its built-in questions.
- **RateRace:** its real home page. The bids there are marked "Illustration" by the app itself.
- **Counsel:** its live demo, step by step. Nothing was accepted or refunded.
- **Park+:** an illustration made from this site's own car park, labelled "Illustration". It is not model output.

---

## 7. Known limits

- **Speed on real devices is not tested.** The room switches to a lighter version below 40 frames a second (`RoomCanvas.tsx` and `WorldScene.tsx`).
- **Phones** were checked only in a simulated phone.
- **Videos in the shared preview** open on YouTube. On the real site they play in place.
- **Broken live sites on 31 December 2026:** RateRace says "This deployment is temporarily paused". The ClinicQuick demo sign-in stays on "Signing in". Neither is linked. The Counsel repository is private, so it is not linked.
- **The LinkedIn key test clicks a fixed position,** `(507, 582)` in a 1400 x 790 window. Update it if the camera or keyboard moves.

---

## 8. Setup, testing and deployment

```bash
git clone https://github.com/avani131313/Personal-website.git
cd Personal-website
npm install
npm run dev
```

Avani's copy is at `/Users/avani/projects/avani-website`. She commits and pushes herself.

Run `npm run build`, then `npm test`. The tests need Google Chrome. After a visual change, also look at screenshots at 1440 x 820 and 390 x 800.

**Deployment (not done yet):** in Vercel, import the GitHub repository. It should detect Vite: build command `npm run build`, output folder `dist`.

---

## 9. Next steps

1. Avani reviews the words in `src/content/`, above all About me and the "My work" labels.
2. She supplies the résumé PDF and current LinkedIn numbers.
3. Quick view: a clean, fast page with everything on it. It can reuse `src/content/`.
4. A soft key click sound, off by default.
5. Link preview picture and title, a real phone test, then Vercel.

**How Avani likes to work:** after each step, briefly say which tools you used, what you did and what she should do next. Give full file paths. Keep explanations short and the code simple.
