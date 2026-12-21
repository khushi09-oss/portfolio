import { projects, type Project } from "./data";
import { Icon } from "./Icon";
import { BoothPhotos } from "./Booth";
import { ProjectActions, projectEmail } from "./ProjectActions";
import { projectHref } from "./routes";
import { PrivateProjectPreview } from "./PrivateProjectPreview";
import { hasPrivatePreview } from "./private-preview";
import { Stamp } from "./Stamp";

export function ProjectPage({
  project,
  night,
}: {
  project: Project;
  night: boolean;
}) {
  const concepts = hasPrivatePreview(project.id);
  const next =
    projects[(projects.findIndex((item) => item.id === project.id) + 1) % projects.length];
  return (
    <article className="project-page page-width" data-tint={project.tint}>
      <a className="back-link" href="/" data-return>
        <Icon name="arrow" size={16} /> Back to the booth
      </a>
      <header className="project-hero">
        <div className="project-hero-copy">
          <h1 tabIndex={-1}>{project.name}</h1>
          <p className="project-role">
            <span className="status-sticker">{project.status}</span>
            {project.role}
          </p>
          <p className="project-lede">{project.overview}</p>
          <ProjectActions project={project} />
        </div>
        <div className="booth project-booth" data-tint={project.tint}>
          <div className="booth-window">
            <BoothPhotos project={project} night={night} eager />
          </div>
        </div>
      </header>
      {project.video && (
        <figure className="project-video" data-tint={project.tint}>
          {/* Silent, and loads nothing until the visitor presses play. */}
          <video
            src={project.video.src}
            poster={project.video.poster}
            aria-label={project.video.label}
            controls
            muted
            playsInline
            preload="none"
            width="1280"
            height="720"
          />
        </figure>
      )}
      <div className="project-body">
        <div className="project-copy">
          <section className="case-section">
            <h2>What I did</h2>
            <p className="contribution-lead">{project.contribution}</p>
          </section>
          {project.sections.map((section) => (
            <section className="case-section" key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </div>
        <aside className="project-aside">
          <div className="sticky-note">
            <Stamp name="star" size={26} />
            <h2>The decision</h2>
            <p>{project.lesson}</p>
          </div>
          <h2>Built with</h2>
          <ul className="stack" aria-label="Tools used">
            {project.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <a className="text-link" href={projectEmail(project)}>
            Ask me about {project.name} <Icon name="diagonal" size={16} />
          </a>
        </aside>
      </div>
      {concepts && <PrivateProjectPreview id={project.id} />}
      {next.id !== project.id && (
        <a className="next-project" href={projectHref(next.id)} data-tint={next.tint}>
          <span>
            <span className="next-label">Next strip</span>
            <strong>{next.name}</strong>
            <span>{next.summary}</span>
          </span>
          <Icon name="arrow" size={24} />
        </a>
      )}
    </article>
  );
}
