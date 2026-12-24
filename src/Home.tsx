import { projects, shots, type Project } from "./data";
import { EXTRA, STICKER } from "./art";
import { Laptop, Phone, Sticker } from "./Devices";
import { projectHref } from "./routes";

export const nn = (i: number) => String(i + 1).padStart(2, "0");

/** The strongest evidence leads: a live app or demo, otherwise the code. */
export function primaryLink(project: Project) {
  if (project.demo)
    return { href: project.demo, label: project.status === "Live app" ? "Open the app" : "Open the demo" };
  if (project.link) return { href: project.link, label: "Code" };
}

function Chapter({ project, i }: { project: Project; i: number }) {
  const { kind, screens } = shots(project), link = primaryLink(project);
  return (
    <section className={`ch${i % 2 ? "" : " dots"}`} id={project.id} aria-labelledby={`${project.id}-h`}>
      <div className="ch-in">
        <div className="ch-head">
          <p className="num">{nn(i)}</p>
          <p className="ch-name">{project.name}</p>
          <h2 id={`${project.id}-h`}>{project.headline}</h2>
          <p className="ch-sub">{project.tagline}</p>
          <div className="acts">
            {link && (
              <a className="btn" href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            )}
            <a className="link how" href={projectHref(project.id)} data-grow>
              How I built it<span className="vh">: {project.name}</span>
            </a>
            <span className="tag">{project.status}</span>
          </div>
        </div>
        {kind === "phone" ? (
          <div className="stage phones" data-p>
            <Phone screen={screens[1]} className="l" />
            <Phone screen={screens[2] ?? screens[0]} className="r" />
            <Phone screen={screens[0]} className="c" />
          </div>
        ) : (
          <div className="stage laptops" data-p>
            <Laptop screen={screens[0]} className="main" />
            <div className="inset">
              <img
                src={screens[1].src}
                srcSet={screens[1].srcSet}
                sizes="(max-width: 833px) 40vw, 320px"
                alt={screens[1].alt}
                width={screens[1].width}
                height={screens[1].height}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        )}
      </div>
      <Sticker art={STICKER[project.id] ?? "star"} className="main" tilt={i % 2 ? 8 : -9} />
      {EXTRA[i] && <Sticker art={EXTRA[i]} className="extra" tilt={i % 2 ? -10 : 12} />}
    </section>
  );
}

export function Home() {
  return (
    <>
      <section className="hero dots" aria-labelledby="heroName">
        <div className="hero-pin">
          <h1 id="heroName" tabIndex={-1}>
            Khushi Sahni
          </h1>
          <p className="lede" id="lede">
            <b>ML engineer.</b> I design and ship whole apps, from the model to the last button.
          </p>
          <Sticker art="shipped" className="h1s" tilt={-8} />
          <Sticker art="sparkle" className="h2s" tilt={0} />
          <Sticker art="heart" className="h3s" tilt={10} />
          <div className="tiles" aria-hidden="true">
            {projects.map((p, i) => (
              <div className="tile" key={p.id}>
                <img src={shots(p).screens[0].src} alt="" loading="eager" decoding="async" />
                <span>
                  <b>{nn(i)}</b>
                  {p.name}
                </span>
              </div>
            ))}
          </div>
          <p className="cue" id="cue">
            Scroll
          </p>
        </div>
      </section>
      <div className="chapters">
        {projects.map((p, i) => (
          <Chapter project={p} i={i} key={p.id} />
        ))}
      </div>
    </>
  );
}

export function Rail() {
  return (
    <nav className="rail" id="rail" aria-label="Projects">
      <div className="shelf" />
      {projects.map((p, i) => (
        <button
          className="ic"
          key={p.id}
          data-id={p.id}
          aria-label={`Go to ${p.name}`}
          onClick={() =>
            document.getElementById(p.id)?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            })
          }
        >
          <img src={shots(p).screens[0].src} alt="" loading="lazy" decoding="async" />
          <span className="tip" aria-hidden="true">
            <b>{nn(i)}</b>
            {p.name}
          </span>
        </button>
      ))}
    </nav>
  );
}
