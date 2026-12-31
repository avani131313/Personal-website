# Avani Tiwari's portfolio

**I build machine learning products.** This is my portfolio, and you can walk through it.

![The control room](public/preview.jpg)

You start in a corridor, walk to a key card with **W A S D** or the arrow keys, and the doors open into a 3D control room. Its screens lead to my work, and each project opens into its own place:

| Project | Place | What it is |
|---|---|---|
| **RateRace** | Auction hall | Live remittance auctions. 1st place and $5,000, Velocity x Stellar Innovation Challenge |
| **ClinicQuick** | Hospital | An AI assistant interviews the patient, and the clinic gets a clear summary. 1st Runner-up, PointClickCare Challenge, Hack the Valley 11 |
| **Counsel** | Courtroom | An AI refund agent for PayPal merchants. Code decides every amount |
| **Park+** | Car park | Machine learning internship. A vehicle detector trained on 454,685 labelled images |

Short on time? The **Recruiter view** at `/quick` has everything on one page, without 3D.

## How it is built

React, TypeScript, Vite, Three.js with React Three Fiber, GSAP and Playwright.

- **One continuous scene.** The corridor and the control room are the same 3D world, so there is no cut or loading when the doors open.
- **Sharp text in 3D.** The wall screens are real HTML, placed over the 3D screens with a perspective transform.
- **It adapts.** The site measures its own speed and lowers the picture quality on slower computers. Without 3D support, visitors get the Recruiter view.
- **Nothing extra to download.** Wood, marble, metal and every sound are made in code.
- **Three colour themes** recolour every material and light.
- **Accessible.** It works by keyboard and touch, and visitors who prefer less motion skip the walk.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm test         # needs Google Chrome
```

## Change it

All the words are in `src/content/`. To add a project, copy `src/content/projects/_template.ts` and follow its steps. The wall makes room by itself, and the Skills page picks up the new tools.

---

[LinkedIn](https://linkedin.com/in/avani-tiwari-uw) · [Devpost](https://devpost.com/a43tiwar) · [Email](mailto:a43tiwar@uwaterloo.ca)
