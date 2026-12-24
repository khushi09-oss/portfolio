import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { projects, shots } from "./data";
import { primaryLink } from "./Home";
import { projectHref } from "./routes";

type Item = { t: string; s: string; img?: string; g?: string; go: () => void };

/** Search everything: projects, case studies and links. Ctrl K or ⌘K anywhere. */
export function Search({ go, home }: { go: (href: string) => void; home: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(""), [sel, setSel] = useState(0);
  // The server renders "Ctrl K"; Apple devices switch to ⌘K once hydrated.
  const mac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  function open() {
    setQ("");
    setSel(0);
    dialog.current?.showModal();
    input.current?.focus();
  }
  const v = q.trim().toLowerCase();
  const found = projects.filter(
    (p) => !v || [p.name, p.headline, p.tagline, p.overview, p.lesson, ...p.stack].join(" ").toLowerCase().includes(v),
  );
  const external = (href: string) => () => window.open(href, "_blank", "noopener");
  const groups: [string, Item[]][] = [
    [
      "Projects",
      found.map((p) => ({
        t: p.name,
        s: v && !p.name.toLowerCase().includes(v) ? (p.stack.find((s) => s.toLowerCase().includes(v)) ?? "Mentioned") : p.status,
        img: shots(p).screens[0].src,
        go: () => {
          const chapter = home && document.getElementById(p.id);
          if (chapter) chapter.scrollIntoView();
          else go(projectHref(p.id));
        },
      })),
    ],
    ["Case studies", v ? found.map((p) => ({ t: `How I built ${p.name}`, s: "Case study", g: "›", go: () => go(projectHref(p.id)) })) : []],
    [
      "Go to",
      [
        { t: "About me", s: "Page", g: "A", go: () => go("/about") },
        { t: "Get in touch", s: "Page", g: "Hi", go: () => go("/contact") },
        { t: "Email Khushi", s: "Mail", g: "@", go: () => (location.href = "mailto:work.khushisahni@gmail.com") },
        { t: "GitHub profile", s: "Link", g: "↗", go: external("https://github.com/khushi09-oss") },
        { t: "LinkedIn", s: "Link", g: "↗", go: external("https://www.linkedin.com/in/khushi-sahni") },
        ...projects.flatMap((p) => {
          const l = primaryLink(p);
          return l ? [{ t: `${l.label}: ${p.name}`, s: "Link", g: "↗", go: external(l.href) }] : [];
        }),
      ].filter((a) => !v || a.t.toLowerCase().includes(v)),
    ],
  ];
  const items = groups.flatMap((g) => g[1]);
  const choose = (i: number) => {
    const it = items[i];
    if (!it) return;
    dialog.current?.close();
    it.go();
  };
  useEffect(() => {
    document.getElementById(`opt-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);
  let n = 0;
  return (
    <>
      <button className="search-btn" onClick={open} aria-keyshortcuts={mac ? "Meta+K" : "Control+K"}>
        Search<kbd>{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        id="spot"
        ref={dialog}
        aria-label="Search"
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}
      >
        <div className="spot">
          <input
            ref={input}
            role="combobox"
            aria-expanded="true"
            aria-controls="res"
            aria-activedescendant={items.length ? `opt-${sel}` : undefined}
            aria-label="Search projects, skills and links"
            placeholder="Search projects, skills, links"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { setSel(Math.min(items.length - 1, sel + 1)); e.preventDefault(); }
              if (e.key === "ArrowUp") { setSel(Math.max(0, sel - 1)); e.preventDefault(); }
              if (e.key === "Enter") choose(sel);
            }}
          />
          <ul id="res" role="listbox" aria-label="Results">
            {items.length === 0 && <li className="empty">Nothing matches “{q}”</li>}
            {groups.filter((g) => g[1].length).map(([h, list]) => (
              <li role="presentation" key={h}>
                <p className="h" aria-hidden="true">{h}</p>
                <ul role="group" aria-label={h}>
                  {list.map((it) => {
                    const k = n++;
                    return (
                      <li
                        key={k}
                        id={`opt-${k}`}
                        className="r"
                        role="option"
                        aria-selected={k === sel}
                        onPointerMove={() => k !== sel && setSel(k)}
                        onClick={() => choose(k)}
                      >
                        {it.img ? <img src={it.img} alt="" /> : <i aria-hidden="true">{it.g}</i>}
                        {it.t}
                        <span>{it.s}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
