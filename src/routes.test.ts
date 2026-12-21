import { describe, expect, it } from "vitest";
import { parseRoute, projectHref, routeHref } from "./routes";

describe("portfolio routes", () => {
  it("sends old gallery, notebook and work links to the booth or the project", () => {
    expect(parseRoute("")).toMatchObject({ name: "home" });
    expect(parseRoute("/projects")).toMatchObject({ name: "home" });
    expect(parseRoute("#work/tiny-town")).toMatchObject({
      name: "work",
      project: { id: "tiny-town" },
    });
    expect(routeHref(parseRoute("/work/hapaxy"))).toBe("/project/hapaxy");
    expect(parseRoute(projectHref("journal-corner"))).toMatchObject({
      name: "project",
      project: { id: "journal-corner" },
    });
  });
  it("keeps lab origins internal and rejects unknown destinations", () => {
    expect(parseRoute("#lab?from=github-mcp")).toMatchObject({
      name: "lab",
      fromProject: "github-mcp",
    });
    expect(parseRoute("#lab?from=https://example.com")).toMatchObject({
      name: "lab",
      fromProject: undefined,
    });
    for (const hash of [
      "#project/missing",
      "#project/recollia",
      "#project/tiny-town/other",
      "#contact/extra",
      "#home//extra",
    ])
      expect(parseRoute(hash).name).toBe("not-found");
  });
});
