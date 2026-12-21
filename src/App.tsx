import {
  lazy,
  Suspense,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { projects } from "./data";
import { projectHref } from "./routes";
import { FocusPage, usePortfolioNavigation } from "./usePortfolioNavigation";
import { Icon } from "./Icon";
import { Booth } from "./Booth";
import { ProfilePage } from "./ProfilePage";
import { ProjectPage } from "./ProjectPage";
import { LoadBoundary } from "./LoadBoundary";
import { Stamp } from "./Stamp";
import "./booth.css";

const Lab = lazy(() =>
  import("./Lab").then((module) => ({ default: module.Lab })),
);

let fallbackNight = false;
function getNight() {
  try {
    return localStorage.getItem("khushi-theme") === "night";
  } catch {
    return fallbackNight;
  }
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("portfolio-theme", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("portfolio-theme", callback);
  };
}

export default function App({ initialUrl }: { initialUrl?: string }) {
  const night = useSyncExternalStore(subscribeTheme, getNight, () => false);
  const navigation = usePortfolioNavigation(initialUrl);
  const { route, hash, visited: learned } = navigation;
  const labCaseHref =
    route.name === "lab" && route.fromProject
      ? projectHref(route.fromProject)
      : undefined;
  useEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", night ? "#2a1730" : "#ffd9e8");
  }, [night]);
  let content: ReactNode;
  if (route.name === "lab")
    content = (
      <Lab
        backHref={labCaseHref}
        caseHref={labCaseHref}
        backLabel={
          route.fromProject
            ? `Back to ${projects.find((item) => item.id === route.fromProject)?.name}`
            : undefined
        }
        night={night}
        discoveries={[...learned]}
        onLearn={() => navigation.discover("source-finding")}
      />
    );
  else
    content = (
      <main id="main" tabIndex={-1}>
        {route.name === "home" && <Booth night={night} visited={learned} />}
        {"project" in route && (
          <ProjectPage project={route.project} night={night} />
        )}
        {(route.name === "about" || route.name === "contact") && (
<ProfilePage contact={route.name === "contact"} />
        )}
        {route.name === "not-found" && (
          <section className="missing-page page-width">
            <Stamp name="cloud" size={72} />
            <h1 tabIndex={-1}>This strip got lost.</h1>
            <p>There’s no page at this address.</p>
            <div className="booth-actions">
              <a className="sticker-button" href="/">
                Back to the booth <Icon name="arrow" size={18} />
              </a>
              <a className="text-link" href="/contact">
                Tell me what you were looking for
              </a>
            </div>
          </section>
        )}
      </main>
    );
  return (
    <div className="portfolio-shell" onClickCapture={navigation.onLinkCapture}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="page-width site-header-inner">
        <a className="wordmark" href="/">
          <Stamp name="heart" size={18} />
          khushi sahni
        </a>
        <nav aria-label="Main navigation">
          <a
            href="/"
            aria-current={
              route.name === "home" || "project" in route ? "page" : undefined
            }
          >
            Work
          </a>
          <a
            href="/lab"
            aria-current={route.name === "lab" ? "page" : undefined}
          >
            Lab
          </a>
          <a
            href="/about"
            aria-current={route.name === "about" ? "page" : undefined}
          >
            About
          </a>
          <a
            href="/contact"
            aria-current={route.name === "contact" ? "page" : undefined}
          >
            Contact
          </a>
        </nav>
        <button
          className="theme-toggle"
          aria-label={night ? "Switch to day mode" : "Switch to night mode"}
          aria-pressed={night}
          onClick={() => {
            fallbackNight = !night;
            try {
              localStorage.setItem("khushi-theme", !night ? "night" : "day");
            } catch {
              /* Theme storage is optional. */
            }
            window.dispatchEvent(new Event("portfolio-theme"));
          }}
        >
          <Icon name="sun" size={16} />
          <Icon name="moon" size={16} />
          <span className="toggle-thumb" />
        </button>
        </div>
      </header>
      <LoadBoundary key={hash}>
        <Suspense
          fallback={
            <main id="main" tabIndex={-1} className="page-width route-loading">
              <h1 tabIndex={-1}>Opening the lab</h1>
              <p role="status">This usually takes a moment.</p>
            </main>
          }
        >
          <FocusPage hash={hash} position={navigation.position}>
            {content}
          </FocusPage>
        </Suspense>
      </LoadBoundary>
      <footer className="site-footer page-width">
        <span>© {new Date().getFullYear()} Khushi Sahni</span>
        <a
          href="https://github.com/khushi09-oss"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <Icon name="diagonal" size={13} />
        </a>
        <a href="/contact">
          Get in touch <Icon name="diagonal" size={13} />
        </a>
      </footer>
    </div>
  );
}
