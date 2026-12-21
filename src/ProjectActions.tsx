import type { Project } from "./data";
import { Icon } from "./Icon";
import { labHref } from "./routes";

export function projectEmail(project: Project) {
  return `mailto:work.khushisahni@gmail.com?subject=${encodeURIComponent(`About ${project.name}`)}`;
}

export function ProjectActions({ project }: { project: Project }) {
  if (!project.link && !project.demo && project.id !== "github-mcp")
    return null;
  // The strongest evidence leads: a live app, otherwise the code.
  return (
    <nav className="project-actions" aria-label={`${project.name} links`}>
      {project.demo && (
        <a
          className="sticker-button"
          href={project.demo}
          target="_blank"
          rel="noreferrer"
        >
          {project.status === "Live app" ? "Open the live app" : "Open live demo"}
          <Icon name="diagonal" size={18} />
        </a>
      )}
      {project.link && (
        <a
          className={project.demo ? "text-link" : "sticker-button"}
          href={project.link}
          target="_blank"
          rel="noreferrer"
        >
          View code <Icon name="diagonal" size={16} />
        </a>
      )}
      {project.id === "github-mcp" && (
        <a className="text-link" href={labHref(project.id)}>
          Try a source check <Icon name="arrow" size={16} />
        </a>
      )}
    </nav>
  );
}
