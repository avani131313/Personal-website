import { useEffect, useRef, useState } from 'react';
import { Project } from '../content/types';

/* A tab on the side of the room. It slides open over the world. */
export default function EngineeringLog({ project }: { project: Project }) {
  const [isOpen, setIsOpen] = useState(false);
  const panel = useRef<HTMLDialogElement>(null!);

  useEffect(() => {
    if (isOpen && !panel.current.open) panel.current.showModal();
    if (!isOpen && panel.current.open) panel.current.close();
  }, [isOpen]);

  return (
    <>
      <button type="button" className="log-tab" onClick={() => setIsOpen(true)} aria-haspopup="dialog">
        Engineering log
      </button>
      <dialog
        ref={panel}
        className="log-panel"
        aria-labelledby="log-title"
        onClose={() => setIsOpen(false)}
        onClick={(event) => { if (event.target === panel.current) setIsOpen(false); }}
      >
        <div className="log-inside">
          <header>
            <div>
              <h2 id="log-title">Engineering log</h2>
              <p>{project.name}: how it was built.</p>
            </div>
            <button type="button" className="close" onClick={() => setIsOpen(false)} aria-label="Close the log">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </header>
          <dl className="case-study">
            {project.problem && <div><dt>The problem</dt><dd>{project.problem}</dd></div>}
            <div><dt>What it does</dt><dd>{project.line}</dd></div>
            {project.note && <div><dt>My part</dt><dd>{project.note}</dd></div>}
            {project.learned && <div><dt>What I learned</dt><dd>{project.learned}</dd></div>}
          </dl>
          <h3 className="log-heading">What went wrong, and the fix</h3>
          {project.log.map(({ by, problem, fix }, index) => (
            <details key={problem} name="log" open={index === 0} style={{ '--turn': index } as React.CSSProperties}>
              <summary>
                <span>{problem}</span>
                <small>{by === 'me' ? 'My work' : 'With the team'}</small>
              </summary>
              <p>{fix}</p>
            </details>
          ))}
        </div>
      </dialog>
    </>
  );
}
