import { useEffect } from "react";
import { FocusPage, usePortfolioNavigation } from "./usePortfolioNavigation";
import { Home, Rail } from "./Home";
import { ProjectPage } from "./ProjectPage";
import { AboutPage } from "./AboutPage";
import { Search } from "./Search";
import { Sticker } from "./Devices";
import { MOCHI } from "./art";
import { routeKey } from "./routes";
import { startMotion } from "./motion";

export default function App({ initialUrl }: { initialUrl?: string }) {
  const navigation = usePortfolioNavigation(initialUrl);
  const { route, hash } = navigation;
  const home = route.name === "home", key = routeKey(route);
  useEffect(() => {
    // index.html marks a first visit to the home page, so the name intro can play once.
    const intro = home && document.documentElement.classList.contains("intro-wait");
    return startMotion(home, intro);
  }, [home, key]);
  return (
    <div className={`shell${home ? " is-home" : ""}`} onClickCapture={navigation.onLinkCapture}>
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
      <nav className="nav" aria-label="Main navigation">
        <div className="chips" id="markChip">
          <a className="mark" href="/" id="mark" aria-current={home ? "page" : undefined}>
            Khushi Sahni
          </a>
        </div>
        <div className="chips">
          <a href="/about" data-grow aria-current={route.name === "about" ? "page" : undefined}>
            About
          </a>
          <Search go={navigation.go} home={home} />
        </div>
      </nav>
      <FocusPage hash={hash} position={navigation.position}>
        <main id="main" tabIndex={-1}>
          {home && <Home />}
          {"project" in route && <ProjectPage project={route.project} />}
          {(route.name === "about" || route.name === "contact") && <AboutPage contact={route.name === "contact"} />}
          {route.name === "not-found" && (
            <section className="missing dots">
              <h1 tabIndex={-1}>Nothing lives here.</h1>
              <p>There’s no page at this address.</p>
              <div className="acts">
                <a className="btn" href="/">
                  See the projects
                </a>
                <a className="link" href="/contact">
                  Tell me what you were looking for
                </a>
              </div>
            </section>
          )}
        </main>
      </FocusPage>
      <footer className="say dots" id="contact">
        <div className="foot">
          <h2>Say hi</h2>
          <p>work.khushisahni@gmail.com</p>
          <div className="acts">
            <a className="btn" href="mailto:work.khushisahni@gmail.com">
              Email me
            </a>
            <a className="link" href="https://github.com/khushi09-oss" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="link" href="https://www.linkedin.com/in/khushi-sahni" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
          <p className="fine">
            © {new Date().getFullYear()} Khushi Sahni. Fonts:{" "}
            <a href="/licenses/inter.txt" target="_blank" rel="noreferrer">Inter</a> and <a href="/licenses/fraunces.txt" target="_blank" rel="noreferrer">Fraunces</a>, SIL Open Font
            License.
          </p>
        </div>
        <Sticker art="star" className="f1" tilt={-12} />
        <Sticker art="heart" className="f2" tilt={8} />
      </footer>
      {home && <Rail />}
      <div className="mochi" id="mochi" aria-hidden="true">
        <button className="bubble" id="bubble" tabIndex={-1} />
        <span dangerouslySetInnerHTML={{ __html: MOCHI }} />
      </div>
    </div>
  );
}
