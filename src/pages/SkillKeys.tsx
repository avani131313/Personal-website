import { useState } from 'react';
import { linkTo, openWithClick } from '../address';
import { projectsUsing, skills } from '../content/skills';
import { playKey } from '../room/sounds';

/* Skills as keys. Press one to see where it was used. */
export default function SkillKeys() {
  const [chosen, setChosen] = useState('Python');
  const usedIn = projectsUsing(chosen);
  return (
    <div className="skill-board">
      <div className="skill-groups">
        {skills.map(({ group, items }) => (
          <section key={group}>
            <h2>{group}</h2>
            <div className="skill-keys">
              {items.map((item) => (
                <button key={item} type="button" aria-pressed={item === chosen} onClick={() => { setChosen(item); playKey(); }} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setChosen(item); }}>{item}</button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <aside className="skill-answer" aria-live="polite">
        <p>Press a key</p>
        <h2>{chosen}</h2>
        {usedIn.length > 0 ? (
          <ul>
            {usedIn.map(({ slug, name, line }) => (
              <li key={slug}><a href={linkTo(slug)} onClick={(event) => openWithClick(event, slug)}><strong>{name} ↗</strong><span>{line}</span></a></li>
            ))}
          </ul>
        ) : <span>Part of my wider toolkit.</span>}
      </aside>
    </div>
  );
}
