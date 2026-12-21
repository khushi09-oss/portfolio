import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects, type Project } from "./data";
import { Icon } from "./Icon";
import { PixelBot } from "./Companion";
import { projectHref } from "./routes";
import { Stamp, type StampName } from "./Stamp";

const decorations: Record<Project["tint"], StampName> = {
  pink: "heart",
  lilac: "cloud",
  mint: "flower",
  butter: "star",
  sky: "sparkle",
  peach: "flower",
};

function reducedMotion() {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** The booth's photos for one project: real screens, a wide capture, or its notes. */
export function BoothPhotos({
  project,
  night,
  eager = false,
  compact = false,
}: {
  project: Project;
  night: boolean;
  eager?: boolean;
  // The home booth keeps one height: two wide photos, three phone ones.
  compact?: boolean;
}) {
  if (project.screens) {
    const landscape = project.screens[0].width > project.screens[0].height;
    return (
      <div className={`booth-photos ${landscape ? "landscape" : "phones"}`} key={project.id}>
        {project.screens.slice(0, compact && landscape ? 2 : 3).map((screen, index) => (
          <figure className="photo" key={screen.src} style={{ "--i": index } as CSSProperties}>
            <img
              src={screen.src}
              srcSet={screen.srcSet}
              sizes={landscape ? "(max-width: 640px) 82vw, 420px" : "(max-width: 640px) 58vw, 220px"}
              alt={screen.alt}
              width={screen.width}
              height={screen.height}
              loading={eager && index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
            <figcaption>{screen.caption}</figcaption>
          </figure>
        ))}
      </div>
    );
  }
  if (project.preview) {
    const { src, nightSrc, srcSet, nightSrcSet, alt, note } = project.preview;
    return (
      <div className="booth-photos wide">
        <figure className="photo">
          <img
            src={night && nightSrc ? nightSrc : src}
            srcSet={night && nightSrc ? nightSrcSet : srcSet}
            sizes="(max-width: 700px) 90vw, 620px"
            alt={alt}
            width="1440"
            height="900"
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
          <figcaption>{note}</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <div className="booth-photos notes">
      {project.sections.map((section, index) => (
        <figure className="photo note" key={section.title} style={{ "--i": index } as CSSProperties}>
          <Stamp name={index === 1 ? "sparkle" : decorations[project.tint]} size={34} />
          <p>{section.title}</p>
          <figcaption>{project.stack[index] ?? project.status}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function Booth({
  night,
  visited,
}: {
  night: boolean;
  visited: Set<string>;
}) {
  const [selectedId, setSelectedId] = useState(projects[0].id);
  const [count, setCount] = useState<number | null>(null);
  // The strip just tapped, marked at once while the countdown runs.
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [flash, setFlash] = useState(0);
  const timers = useRef<number[]>([]);
  const project = projects.find((item) => item.id === selectedId) ?? projects[0];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function choose(id: string) {
    if (id === (pendingId ?? selectedId)) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (reducedMotion()) {
      setCount(null);
      setPendingId(null);
      setSelectedId(id);
      return;
    }
    setPendingId(id);
    // Fetch the new photos during the countdown so they print fully loaded.
    for (const screen of projects.find((item) => item.id === id)?.screens ?? []) {
      const image = new Image();
      image.sizes = screen.width > screen.height ? "(max-width: 640px) 82vw, 420px" : "(max-width: 640px) 58vw, 220px";
      image.srcset = screen.srcSet;
    }
    // A short 3-2-1, then the flash reveals the new photos.
    [3, 2, 1].forEach((n, i) =>
      timers.current.push(window.setTimeout(() => setCount(n), i * 190)),
    );
    timers.current.push(
      window.setTimeout(() => {
        setCount(null);
        setPendingId(null);
        setSelectedId(id);
        setFlash((value) => value + 1);
      }, 570),
    );
  }

  const primary = project.demo ?? project.link;
  return (
    <>
      <section className="booth-home page-width" aria-labelledby="home-title">
        <div className="booth" data-tint={project.tint}>
          <div className="booth-bar">
            <p className="booth-now" aria-live="polite">
              <Stamp name={decorations[project.tint]} size={22} />
              <strong>{project.name}</strong>
              <span>{project.status}</span>
            </p>
            <span className="countdown" aria-hidden="true">
              {pendingId && (
                <svg className="count-ring" viewBox="0 0 36 36" key={pendingId}>
                  <circle cx="18" cy="18" r="16" pathLength="100" />
                </svg>
              )}
              {count === null ? (
                <Stamp name="camera" size={30} />
              ) : (
                <span className="count-digit" key={count}>
                  {count}
                </span>
              )}
            </span>
          </div>
          <div className="booth-window">
            {flash > 0 && <span className="flash" key={flash} aria-hidden="true" />}
            <BoothPhotos key={project.id} project={project} night={night} eager compact />
          </div>
          <div className="strip-rail" role="group" aria-label="Choose a project">
            {projects.map((item) => (
              <button
                key={item.id}
                className="strip-pick"
                data-tint={item.tint}
                aria-pressed={item.id === (pendingId ?? selectedId)}
                onClick={() => choose(item.id)}
              >
                <Stamp name={decorations[item.tint]} size={18} />
                <span>{item.name}</span>
                {visited.has(item.id) && (
                  <span className="visited">
                    <Stamp name="heart" size={12} /> seen
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="booth-intro">
          <h1 id="home-title" tabIndex={-1}>
            ML engineer. I also design and ship whole apps.
          </h1>
          <p className="booth-lede">
            I’m Khushi Sahni. Pick a strip in the booth to see a project’s real
            screens, then open it or read how I built it.
          </p>
          <div className="booth-selected">
            <p>{project.summary}</p>
            <div className="booth-actions">
              {primary && (
                <a
                  className="sticker-button"
                  href={primary}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.demo ? `Open ${project.name}` : "View the code"}
                  <Icon name="diagonal" size={18} />
                </a>
              )}
              <a className="text-link" href={projectHref(project.id)}>
                How I built it <Icon name="arrow" size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="strips page-width" aria-labelledby="strips-title">
        <h2 id="strips-title">Every strip</h2>
        <ul className="strip-list">
          {projects.map((item) => (
            <li key={item.id} data-tint={item.tint}>
              <a className="strip-card" href={projectHref(item.id)}>
                <span className="strip-thumbs" aria-hidden="true">
                  {item.cover || (item.screens && item.screens[0].width > item.screens[0].height) ? (
                    <img
                      className="wide"
                      src={(item.cover ?? item.screens![0]).src}
                      srcSet={(item.cover ?? item.screens![0]).srcSet}
                      sizes="(max-width: 640px) 86vw, 360px"
                      alt=""
                      width="480"
                      height="300"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : item.screens ? (
                    item.screens.slice(0, 2).map((screen) => (
                      <img key={screen.src} src={screen.src} srcSet={screen.srcSet} sizes="(max-width: 640px) 38vw, 160px" alt="" width="150" height="300" loading="lazy" decoding="async" />
                    ))
                  ) : item.preview ? (
                    <img
                      className="wide"
                      src={item.preview.src}
                      srcSet={item.preview.srcSet}
                      sizes="(max-width: 640px) 86vw, 360px"
                      alt=""
                      width="480"
                      height="300"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    item.sections.slice(0, 2).map((section, index) => (
                      <span className="thumb-note" key={section.title}>
                        <Stamp name={index ? "sparkle" : decorations[item.tint]} size={22} />
                        {section.title}
                      </span>
                    ))
                  )}
                </span>
                <span className="strip-text">
                  <strong>{item.name}</strong>
                  <span className="strip-status">{item.status}</span>
                  <span className="strip-summary">{item.summary}</span>
                </span>
                {visited.has(item.id) && (
                  <span className="visited">
                    <Stamp name="heart" size={12} /> seen
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="booth-extras page-width" aria-label="More">
        <a className="extra-card lab-card" href="/lab">
          <PixelBot growth={visited.size >= 4 ? 2 : visited.size >= 2 ? 1 : 0} />
          <span>
            <strong>Play in the Lab</strong>
            <span>
              Check a source with my pixel companion, or steer the machine with
              your hand.
            </span>
          </span>
          <Icon name="arrow" size={20} />
        </a>
        <a className="extra-card" href="/contact">
          <Stamp name="heart" size={40} />
          <span>
            <strong>Say hello</strong>
            <span>Roles, freelance builds, or just a question about a project.</span>
          </span>
          <Icon name="arrow" size={20} />
        </a>
      </section>
    </>
  );
}
