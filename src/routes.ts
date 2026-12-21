import { projects, type Project } from "./data";

export type Route =
  | { name: "home" }
  // Old notebook links (/work/<id>) still open the matching project.
  | { name: "work"; project: Project }
  | { name: "project"; project: Project }
  | { name: "lab"; fromProject?: string }
  | { name: "about" | "contact" | "not-found" };

export function projectHref(id: string) {
  return `/project/${encodeURIComponent(id)}`;
}
export function labHref(id: string) {
  return `/lab?from=${encodeURIComponent(id)}`;
}

export function parseRoute(hash: string): Route {
  const [path, query] = hash
    .replace(/^(#|\/)/, "")
    .replace(/\/(?=\?|$)/, "")
    .split("?");
  const [name, rawId, ...extra] = path.split("/");
  if (extra.length) return { name: "not-found" };
  let id: string | undefined;
  try {
    id = rawId === undefined ? undefined : decodeURIComponent(rawId);
  } catch {
    return { name: "not-found" };
  }
  const params = new URLSearchParams(query);
  if (name === "work" || name === "project") {
    const project = projects.find((item) => item.id === (id || projects[0].id));
    if (!project || (name === "project" && !id)) return { name: "not-found" };
    return { name, project };
  }
  if (id) return { name: "not-found" };
  if (!name || name === "home" || name === "projects") return { name: "home" };
  if (name === "lab")
    return {
      name,
      fromProject: projects.find((item) => item.id === params.get("from"))?.id,
    };
  if (name === "about" || name === "contact") return { name };
  return { name: "not-found" };
}

export function routeKey(route: Route) {
  if ("project" in route) return `project:${route.project.id}`;
  if (route.name === "lab") return `lab:${route.fromProject || ""}`;
  return route.name;
}

export function routeHref(route: Route) {
  if (route.name === "home") return "/";
  if ("project" in route) return projectHref(route.project.id);
  if (route.name === "lab")
    return route.fromProject ? labHref(route.fromProject) : "/lab";
  return route.name === "not-found" ? "/404" : `/${route.name}`;
}
