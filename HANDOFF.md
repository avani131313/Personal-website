# Handoff: Avani's website

For anyone, or any AI assistant, who continues this project. Updated 1 January 2027.

**Rule: do not rebuild finished work or change the design direction.** Extend what is here.

---

## 1. The idea

Visitors walk down a lit corridor, use a key card, and the doors open into Avani's control room. Its screens lead to her work. Founders, engineers and recruiters arrive from cold messages, so within seconds they should understand that she builds machine learning products.

1. **Entrance:** visitors walk down the corridor themselves with W A S D or the arrow keys, and look around with the mouse. On phones they hold the arrows on the screen. At the key card they click it or press Enter, and the doors open. It can be skipped, and plays once per visit, only on the front page. **Avani asked for walking, not a button that moves you.** Her name is only on the key card here, not in the corner or above the door.
2. **Main wall:** five screens: About me, Experience, Projects, Skills, Certifications.
3. **Projects wall:** one screen per project, playing a recording.
4. **Worlds:** a hospital, auction hall, courtroom and car park. Each has the demo on a big screen, a keyboard with the tech stack, and an engineering log.
5. **Quick view** (`/quick`): everything on one fast page, without 3D.

### Look

- **Three colour themes:** Solar (first), Aurora and Glacier. **Avani has not chosen one yet. Keep all three.** Every object takes its colours from `src/room/palette.ts`. Never write a fixed theme colour in a component.
- **She found an all-dark navy version "too dull".** Keep the warmth and colour.
- **Fonts:** Space Grotesk for titles, DM Sans for text, DM Mono for small labels. The files are in `src/fonts`.
- **Avoid:** cartoon or low-poly objects, 3D people, skill percentage bars, long text.

### Never

- Invent facts, numbers, testimonials or company logos. Ask Avani.
- Mention her year of study or graduation date.
- Add her phone number.
- Commit keys or passwords.

---

## 2. How to change things

| To change | Edit |
|---|---|
| Add a project | Copy `src/content/projects/_template.ts` and follow its steps |
| About me, email, links, résumé | `src/content/profile.ts` |
| Jobs, skills, certificates | The other files in `src/content/` |
| The short facts on the wall screens | `src/room/ScreenCovers.tsx` |
| The two award monitors | `src/room/AmbientScreens.tsx` and `src/room/AmbientLegends.tsx` |
| Theme colours | `src/room/palette.ts` for 3D, `src/styles/site.css` for text and buttons |
| The first theme | The last line of `initial()` in `src/room/palette.ts` |
| Walking speed | `walkingSpeed` in `src/room/walking.ts` |
| Speed of the card and doors | `src/room/entranceMoves.ts` |
| Corridor size and key card position | `corridor` and `cardPlace` in `src/room/roomSettings.ts` |

A new kind of place: add a file in `src/worlds/places/`, its name to `PlaceName` in `src/content/types.ts`, and a line to `places` in `src/worlds/WorldScene.tsx`.

---

## 3. Files

```text
src/
  App.tsx                 Decides what shows: the entrance, a wall, a page or a world
  address.ts              Page addresses and links
  content/                The words
  room/
    entrance.ts           Which step of the entrance you are on
    walking.ts            Which keys are held, where you stand, and what you can't walk through
    entranceMoves.ts      Timing of the card and doors (GSAP)
    EntranceControls.tsx  The keys, the hint and the Skip button
    Corridor.tsx          The corridor, doors, card, stand and reader
    CameraMoves.tsx       The only file that moves the room's camera
    ControlRoom.tsx       Puts the room together
    WallScreens.tsx       The physical screens
    ScreenCovers.tsx      What the screens show (HTML laid over the 3D screens, so it stays sharp)
    projectCover.ts       Lines that HTML up with the 3D screens
    Keyboard.tsx          Any keyboard, from a list in keyboardKeys.ts
    Lighting.tsx          All lights in the room and corridor
    renderQuality.ts      Picks the picture quality by itself
    palette.ts            The three themes
  worlds/                 World.tsx (words), WorldScene.tsx (camera, screen, desk), places/
  pages/                  SectionPage.tsx, QuickView.tsx
public/live/              Recordings (.mp4) and still pictures (.webp)
public/preview.jpg        The picture shown when the link is shared
tests/                    21 browser tests
```

---

## 4. Decisions and why

| Decision | Reason |
|---|---|
| The corridor and room are one 3D scene | The doors open onto the real room, with no cut or loading |
| Corridor lights stay in the scene, switched off, after you enter | Removing a light makes every material reload, which stutters |
| The room is prepared while you stand in the corridor | So nothing stutters when the doors open |
| Links such as `/clinicquick` skip the entrance | Someone sent to a project should see it at once |
| Visitors who prefer less motion skip the entrance | Accessibility |
| No quality setting | Visitors should not have to choose. The site drops the floor reflection first, then the pixel count |
| LinkedIn, GitHub, Devpost and Email are on the keyboard only | They used to appear three times. Phones still get text links, because the keys are too small |
| Recordings, not live sites | They load fast and never sleep |
| Each log entry says "My work" or "With the team" | Honest about team projects |

---

## 5. Where the recordings come from

- **ClinicQuick:** its real code, run on a computer with its demo patients. All patient data is synthetic.
- **RateRace:** its real home page. The bids are marked "Illustration" by the app itself.
- **Counsel:** its live demo, step by step.
- **Park+:** an illustration, labelled as one. It is not model output, because the code belongs to Park+.

---

## 6. Known limits

- **Speed on real devices is not tested.** It was built on a computer without a graphics card.
- **Phones** were checked only at phone size in a desktop browser.
- **Broken on 31 December 2026:** RateRace's live site says "temporarily paused", and ClinicQuick's demo sign-in hangs. Neither is linked.
- **The LinkedIn key test clicks a fixed position,** `(507, 582)` in a 1400 x 790 window. Update it if the camera or keyboard moves.
- Keep `three` below 0.188 and `react` below 19.4. Other packages need those versions.

---

## 7. Setup, testing and deployment

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm test         # needs Google Chrome
```

Avani's copy: `/Users/avani/projects/avani-website`. GitHub: `avani131313/Personal-website`. She commits and pushes herself.

**Deployment (not done yet):** in Vercel, import the GitHub repository. It detects Vite by itself. There are no environment variables to add.

---

## 8. Next steps

1. Avani chooses a theme, or keeps all three.
2. She checks the words in `src/content/` and `src/room/ScreenCovers.tsx`.
3. Test on her laptop and phone, then deploy.
4. Later: a soft sound for the doors and keys, off by default.

**How Avani likes to work:** after each step, briefly say which tools you used, what you did and what she should do next. Give full file paths. Keep explanations short and the code simple.
