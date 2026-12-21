import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { parseRoute, routeHref, routeKey } from "./routes";
import { pageMetadata } from "./page-metadata";

function locationHref() {
  // Legacy #fragments and /work/<id> links settle on their canonical URL.
  return location.hash || location.pathname.startsWith("/work")
    ? routeHref(parseRoute(location.hash || location.pathname))
    : location.pathname + location.search;
}

type Position = { key: string; y: number; focus?: string; focusId?: string };
function returnPositions(state: unknown) {
  const positions = new Map<string, Position>();
  if (
    !state ||
    typeof state !== "object" ||
    !("portfolioReturns" in state) ||
    !Array.isArray(state.portfolioReturns)
  )
    return positions;
  for (const item of state.portfolioReturns.slice(-50)) {
    if (!item || typeof item !== "object" || typeof item.key !== "string")
      continue;
    const position = savedPosition({ portfolioPosition: item }, item.key);
    if (position) positions.set(position.key, position);
  }
  return positions;
}
function savedPosition(state: unknown, key: string): Position | undefined {
  if (!state || typeof state !== "object" || !("portfolioPosition" in state))
    return;
  const p = state.portfolioPosition;
  if (
    !p ||
    typeof p !== "object" ||
    !("key" in p) ||
    !("y" in p) ||
    p.key !== key ||
    typeof p.y !== "number" ||
    !Number.isFinite(p.y) ||
    p.y < 0
  )
    return;
  return {
    key,
    y: p.y,
    focus: "focus" in p && typeof p.focus === "string" ? p.focus : undefined,
    focusId: "focusId" in p && typeof p.focusId === "string" ? p.focusId : undefined,
  };
}

export function usePortfolioNavigation(initialUrl?: string) {
  const [state, setState] = useState(() => {
    const hash = initialUrl ?? locationHref(),
      route = parseRoute(hash);
    const project = "project" in route ? route.project : undefined;
    return {
      hash,
      position: savedPosition(
        typeof history === "undefined" ? undefined : history.state,
        routeKey(route),
      ),
      projectId: project?.id,
      visited: new Set<string>(project ? [project.id] : []),
    };
  });
  const positions = useRef(
    returnPositions(typeof history === "undefined" ? undefined : history.state),
  );
  const returning = useRef(false);
  const route = parseRoute(state.hash);
  useEffect(() => {
    const oldRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    if (location.hash || location.pathname.startsWith("/work"))
      history.replaceState(history.state, "", locationHref());
    function navigate() {
      const hash = locationHref(),
        next = parseRoute(hash),
        key = routeKey(next);
      const position = returning.current
        ? positions.current.get(key) || savedPosition(history.state, key)
        : savedPosition(history.state, key);
      history.replaceState(
        {
          ...history.state,
          portfolioReturns: [...positions.current.values()].slice(-50),
          ...(position ? { portfolioPosition: position } : {}),
        },
        "",
        hash,
      );
      returning.current = false;
      setState((previous) => ({
        hash,
        position,
        projectId: "project" in next ? next.project.id : previous.projectId,
        visited:
          "project" in next
            ? new Set(previous.visited).add(next.project.id)
            : previous.visited,
      }));
    }
    window.addEventListener("hashchange", navigate);
    window.addEventListener("popstate", navigate);
    return () => {
      history.scrollRestoration = oldRestoration;
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("popstate", navigate);
    };
  }, []);
  function remember(focus?: string, focusId?: string) {
    const position = { key: routeKey(route), y: scrollY, focus, focusId };
    positions.current.set(position.key, position);
    history.replaceState(
      {
        ...history.state,
        portfolioPosition: position,
        portfolioReturns: [...positions.current.values()].slice(-50),
      },
      "",
    );
  }
  function onLinkCapture(event: MouseEvent<HTMLElement>) {
    if (
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>(
      "a[href]",
    );
    const href = anchor?.getAttribute("href");
    if (
      !href ||
      href === "#main" ||
      anchor?.target === "_blank" ||
      (!href.startsWith("#") && !href.startsWith("/")) ||
      new URL(href, location.href).origin !== location.origin
    )
      return;
    if (routeKey(parseRoute(href)) === routeKey(route)) {
      event.preventDefault();
      returning.current = false;
      document
        .querySelector<HTMLElement>("main h1")
        ?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    remember(href, anchor?.id || undefined);
    returning.current = anchor?.hasAttribute("data-return") || false;
    event.preventDefault();
    const go = () => {
      history.pushState(
        { portfolioReturns: [...positions.current.values()].slice(-50) },
        "",
        routeHref(parseRoute(href)),
      );
      // Render synchronously so a view transition captures the new page.
      flushSync(() => window.dispatchEvent(new PopStateEvent("popstate")));
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(go);
    else go();
  }
  function discover(id: string) {
    setState((previous) => ({
      ...previous,
      visited: new Set(previous.visited).add(id),
    }));
  }
  return { ...state, route, onLinkCapture, discover };
}

export function FocusPage({
  hash,
  position,
  children,
}: {
  hash: string;
  position?: Position;
  children: ReactNode;
}) {
  useLayoutEffect(() => {
    const heading = document.querySelector<HTMLElement>("main h1");
    const metadata = pageMetadata(hash);
    document.title = metadata.title;
    const updateMeta = (selector: string, value: string) =>
      document
        .querySelector<HTMLMetaElement>(selector)
        ?.setAttribute("content", value);
    updateMeta('meta[name="description"]', metadata.description);
    updateMeta('meta[property="og:title"]', metadata.title);
    updateMeta('meta[property="og:description"]', metadata.description);
    const canonical = new URL(metadata.path, location.origin).href;
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", canonical);
    updateMeta('meta[property="og:url"]', canonical);
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (metadata.noindex && !robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.append(robots);
    }
    robots?.setAttribute(
      "content",
      metadata.noindex ? "noindex" : "index,follow",
    );
    if (position) {
      const target = [
        ...document.querySelectorAll<HTMLAnchorElement>("main a[href]"),
      ].find((a) => a.getAttribute("href") === position.focus);
      (target || heading)?.focus({ preventScroll: true });
      window.scrollTo({ top: position.y, behavior: "instant" });
      if (position.focusId) {
        // Wait a frame so the restored page has rendered the invoking link.
        const frame = requestAnimationFrame(() => {
          const invokingLink = document.getElementById(position.focusId!);
          if (invokingLink && invokingLink.getAttribute("href") === position.focus)
            invokingLink.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
      }
    } else {
      heading?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [hash, position]);
  return children;
}
