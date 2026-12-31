# Avani's website

A 3D control room, reached through a corridor, built with React, Vite, TypeScript and React Three Fiber.

    npm install
    npm run dev      # open http://localhost:5173
    npm run build    # make the final version
    npm test         # check it with Playwright

## Changing things

All the words are in `src/content/`.

| To change | Edit |
|---|---|
| Add a project | Copy `src/content/projects/_template.ts` and follow its steps |
| Change a project | Its file in `src/content/projects/` |
| About me, email, links, résumé | `src/content/profile.ts` |
| Jobs | `src/content/experience.ts` |
| Skills | `src/content/skills.ts` |
| Certificates and awards | `src/content/certifications.ts` |
| Add a screen to the main wall | `src/content/walls.ts` |

Read `HANDOFF.md` for how everything fits together.
