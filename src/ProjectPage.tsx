import { projects, shots, type Project } from "./data";
import { Laptop, Phone } from "./Devices";
import { nn, primaryLink } from "./Home";
import { projectHref } from "./routes";
import { PrivateProjectPreview } from "./PrivateProjectPreview";
import { hasPrivatePreview } from "./private-preview";

export function projectEmail(project: Project) {
  return `mailto:work.khushisahni@gmail.com?subject=${encodeURIComponent(`About ${project.name}`)}`;
}

/** The case study. Opened from the home page, it grows out of the link that opened it. */
export function ProjectPage({ project }: { project: Project }) {
  const i = projects.findIndex((item) => item.id === project.id);
  const next = projects[(i + 1) % projects.length];
  const { kind, screens } = shots(project), link = primaryLink(project);
  return (
    <article className="cs" data-grow>
      <a className="back" href="/" data-return>
        All projects
      </a>
      <p className="num">{nn(i)}</p>
      <h1 tabIndex={-1}>{project.name}</h1>
      <p className="cs-head">{project.headline}</p>
      <p className="cs-lede">{project.overview}</p>
      <div className="acts">
        {link && (
          <a className="btn" href={link.href} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        )}
        {project.demo && project.link && (
          <a className="link" href={project.link} target="_blank" rel="noreferrer">
            Code
          </a>
        )}
        <span className="tag">{project.status}</span>
      </div>
      <div className={`lstage ${kind === "phone" ? "" : "two"}`}>
        {kind === "phone"
          ? screens.slice(0, 3).map((s, k) => <Phone screen={s} key={s.src} eager={k === 0} />)
          : screens.slice(0, 2).map((s, k) => <Laptop screen={s} key={s.src} eager={k === 0} />)}
      </div>
      <div className="did">
        <h2>What I did</h2>
        <p>{project.contribution}</p>
        <p className="role">{project.role}</p>
      </div>
      <div className="lfacts">
        {project.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
      <div className="decision">
        <h2>The decision</h2>
        <p>{project.lesson}</p>
      </div>
      <h2 className="vh">Built with</h2>
      <ul className="lstack" aria-label="Tools used">
        {project.stack.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
      <a className="link ask" href={projectEmail(project)}>
        Ask me about {project.name}
      </a>
      {hasPrivatePreview(project.id) && <PrivateProjectPreview id={project.id} />}
      {next.id !== project.id && (
        <a className="next" href={projectHref(next.id)}>
          <small>Next project</small>
          <b>{next.name}</b>
          <span>{next.headline}</span>
        </a>
      )}
    </article>
  );
}
