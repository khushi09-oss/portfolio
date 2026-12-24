import { useEffect, useRef, useState } from "react";
import { projects } from "./data";
import { projectHref } from "./routes";

type Note = "me" | "skills" | "contact";
const EMAIL = "work.khushisahni@gmail.com";
const skills = new Map<string, typeof projects>();
for (const p of projects) for (const s of p.stack) skills.set(s, [...(skills.get(s) ?? []), p]);

const NOTES: { id: Note; name: string; preview: string }[] = [
  { id: "me", name: "Khushi Sahni", preview: "ML engineer. I design and ship whole apps." },
  { id: "skills", name: "Skills", preview: [...skills.keys()].slice(0, 5).join(", ") },
  { id: "contact", name: "Say hi", preview: EMAIL },
];

/** About and Contact: a glass notes window. Drag its bar down, or press Done, to put it away. */
export function AboutPage({ contact }: { contact: boolean }) {
  const [note, setNote] = useState<Note>(contact ? "contact" : "me");
  const [detail, setDetail] = useState(true);
  const [copied, setCopied] = useState("");
  const win = useRef<HTMLDivElement>(null), grab = useRef<HTMLDivElement>(null), done = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(contact ? "contact" : "me");
  if (open !== (contact ? "contact" : "me")) {
    // The route changed between /about and /contact while this page stayed mounted.
    setOpen(contact ? "contact" : "me");
    setNote(contact ? "contact" : "me");
    setDetail(true);
  }
  const pick = (id: Note) => {
    setNote(id);
    setDetail(true);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".win .page h1")?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    const bar = grab.current!, w = win.current!;
    const rubber = (o: number, dim: number, c = 0.55) => (o * dim * c) / (dim + c * Math.abs(o));
    const set = (y: number) => { w.style.setProperty("--dy", y + "px"); bar.style.setProperty("--dy", y + "px"); };
    const down = (e: PointerEvent) => {
      bar.setPointerCapture(e.pointerId);
      w.classList.add("held");
      const oy = e.clientY;
      let y = 0, last = [e.clientY, e.timeStamp], v = 0;
      const move = (m: PointerEvent) => {
        const ry = m.clientY - oy;
        y = ry > 0 ? ry : rubber(ry, innerHeight);
        v = (m.clientY - last[0]) / Math.max(1, m.timeStamp - last[1]);
        last = [m.clientY, m.timeStamp];
        set(y);
      };
      const up = () => {
        bar.removeEventListener("pointermove", move);
        bar.removeEventListener("pointerup", up);
        bar.removeEventListener("pointercancel", up);
        w.classList.remove("held");
        // Project the release: a flick down puts it away even from a short drag.
        if (y + v * 200 > innerHeight * 0.25) done.current?.click();
        else set(0);
      };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
      bar.addEventListener("pointercancel", up);
    };
    bar.addEventListener("pointerdown", down);
    return () => bar.removeEventListener("pointerdown", down);
  }, []);

  return (
    <div className="about dots">
      <div className={`win${detail ? " detail" : ""}`} ref={win} data-grow>
        <nav className="side" aria-label="Notes">
          <p className="grp">Pinned</p>
          {NOTES.map((n) => (
            <button className="note" key={n.id} aria-current={note === n.id} onClick={() => pick(n.id)}>
              <b>{n.name}</b>
              <span>{n.preview}</span>
            </button>
          ))}
        </nav>
        <article className="page">
          <a className="done" href="/" data-return ref={done}>
            Done
          </a>
          <button className="back" onClick={() => setDetail(false)}>
            Notes
          </button>
          {note === "me" && (
            <>
              <h1 tabIndex={-1}>Khushi Sahni</h1>
              <p className="sub">ML engineer. I design and ship whole apps.</p>
              <p className="copy">
                I work across ML, backend code and frontend features. At Recollia, I built an AI tutor for medical exam
                prep. I also teach Python to school kids.
              </p>
              <ul className="cv">
                <li>
                  <h2>Machine Learning Engineer</h2>
                  <p>Recollia, medical exam-prep AI</p>
                  <p className="when">May to October 2026</p>
                </li>
                <li>
                  <h2>AI-ML Product Developer Intern</h2>
                  <p>GrapeDawn, AI and multi-tenant platforms</p>
                  <p className="when">July 2025 to May 2026</p>
                </li>
                <li>
                  <h2>AI/ML Lead, GDGoC</h2>
                  <p>Agent and RAG workshops, mentoring, and Python tuitions.</p>
                  <p className="when">Teaching and community</p>
                </li>
                <li>
                  <h2>B.Tech, AI and Data Science</h2>
                  <p>Ajeenkya D Y Patil University, CGPA 8.5</p>
                </li>
              </ul>
              <div className="acts">
                <a className="btn" href={`mailto:${EMAIL}`}>
                  Email me
                </a>
                <a className="link" href="https://github.com/khushi09-oss" target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </div>
            </>
          )}
          {note === "skills" && (
            <>
              <h1 tabIndex={-1}>Skills</h1>
              <p className="sub">What I used, and where.</p>
              <ul className="skills">
                {[...skills].map(([s, ps]) => (
                  <li key={s}>
                    <b>{s}</b>
                    <span>
                      {ps.map((p) => (
                        <a key={p.id} href={projectHref(p.id)}>
                          {p.name}
                        </a>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {note === "contact" && (
            <>
              <h1 tabIndex={-1}>Say hi</h1>
              <p className="sub">The quickest way to reach me is email.</p>
              <p className="copy">
                I can help build an AI feature, connect it to your backend, or turn a prototype into a working interface.
                Tell me what you’re building, where you need help and your timeline. For engineering roles, send the role
                and team details.
              </p>
              <p className="addr">
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <button
                  className="link"
                  onClick={async () => {
                    try {
                      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
                      await navigator.clipboard.writeText(EMAIL);
                      setCopied("Email copied.");
                    } catch {
                      setCopied("Select the address above to copy it.");
                    }
                  }}
                >
                  Copy email
                </button>
              </p>
              <p className="copied" role="status">
                {copied}
              </p>
              <div className="acts">
                <a className="btn" href={`mailto:${EMAIL}`}>
                  Email me
                </a>
                <a className="link" href="https://www.linkedin.com/in/khushi-sahni" target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
                <a className="link" href="https://github.com/khushi09-oss" target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </div>
            </>
          )}
        </article>
      </div>
      <div className="grab" ref={grab} aria-hidden="true" />
    </div>
  );
}
