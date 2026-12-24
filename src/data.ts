export type Screen = {
  src: string;
  srcSet: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type Project = {
  id: string;
  name: string;
  /** The chapter headline on the home page. */
  headline: string;
  /** One sentence under the headline. */
  tagline: string;
  summary: string;
  overview: string;
  contribution: string;
  role: string;
  stack: string[];
  sections: { title: string; body: string }[];
  lesson: string;
  link?: string;
  demo?: string;
  status: string;
  tint: "pink" | "lilac" | "mint" | "butter" | "sky" | "peach";
  /** Captures of the real app, shown on phone or laptop frames. */
  screens?: Screen[];
  // The strip card's thumbnail on the home page, when it isn't the first screen.
  cover?: Screen;
  /** A wide capture of the real interface. */
  preview?: {
    src: string;
    nightSrc?: string;
    srcSet?: string;
    nightSrcSet?: string;
    alt: string;
    note: string;
  };
};

function phone(
  name: string,
  caption: string,
  alt: string,
  height: number,
): Screen {
  return {
    src: `/projects/${name}-590.webp`,
    srcSet: `/projects/${name}-590.webp 590w`,
    caption,
    alt,
    width: 590,
    height,
  };
}

function wide(name: string, caption: string, alt: string): Screen {
  return {
    src: `/projects/${name}-1280.webp`,
    srcSet: `/projects/${name}-640.webp 640w, /projects/${name}-1280.webp 1280w`,
    caption,
    alt,
    width: 1280,
    height: 800,
  };
}

export const projects: Project[] = [
  {
    id: "journal-corner",
    name: "Journal Corner",
    headline: "Write every day. Keep it to yourself.",
    tagline:
      "A daily journal that earns a star for every entry. Entries stay on your phone unless you turn on encrypted sync.",
    tint: "pink",
    summary:
      "A daily journal for your phone’s home screen: one question a day, and every entry lights a star.",
    overview:
      "A small daily journal you add to your phone’s home screen. Each day it asks one question, and every day you write lights a star in that month’s sky.",
    contribution:
      "I designed and built it: the app, nine journal themes, offline support, daily push reminders, and optional accounts with end-to-end encrypted sync.",
    role: "Personal product",
    stack: ["JavaScript", "Service worker", "Cloudflare Workers", "D1"],
    status: "Live app",
    demo: "https://journalcorner.me",
    screens: [
      phone(
        "journal-corner-today",
        "today’s question",
        "Journal Corner's Today screen in the pink notebook theme: the day's question, a handwritten entry and a Save button. Demo data.",
        1200,
      ),
      phone(
        "journal-corner-stars",
        "a month of stars",
        "Journal Corner's Stars screen: a December calendar drawn as a night sky, with a star for each day written. Demo data.",
        1200,
      ),
      phone(
        "journal-corner-garden",
        "garden theme",
        "Journal Corner's Today screen in the green garden theme. Demo data.",
        1200,
      ),
    ],
    sections: [
      {
        title: "Entries stay on the phone",
        body: "Entries and photos are kept on the person’s device. The server stores only what it needs to send a reminder: the browser’s push address, the chosen time and the time zone.",
      },
      {
        title: "Reminders that keep time",
        body: "A Cloudflare Worker checks every minute for reminders that are due and sends them with Web Push. Tests cover reminder times across time zones and clock changes, sending each one once, and spreading a busy minute over the next ones.",
      },
      {
        title: "Sync without reading the journal",
        body: "Accounts are off by default. Where they’re on, a signed-in person’s journal follows them between devices, end-to-end encrypted. The key lives in their own Google Drive and on their devices.",
      },
    ],
    lesson:
      "I kept entries on the device and gave the server only what reminders need, so writing never depends on trusting a server with the journal.",
  },
  {
    id: "hapaxy",
    name: "hapaxy",
    headline: "The rarer the answer, the better the stamp.",
    tagline:
      "Ten questions a day. Answers are checked on the server, and the limit holds when everyone taps at once.",
    tint: "lilac",
    summary:
      "Small communities and ten quick questions a day. The rarer your answer, the better the stamp.",
    overview:
      "Small communities where people who love the same thing ask each other questions, plus ten quick questions a day for everyone. The rarer your answer, the better the stamp.",
    contribution:
      "I designed and built the whole app: answer matching and scoring, guest play and sign-in, communities, reports, and the Node server on AWS Amplify with Postgres.",
    role: "Personal product",
    stack: ["JavaScript", "Node", "PostgreSQL", "AWS Amplify"],
    status: "Live app",
    demo: "https://hapaxy.amplify.app",
    screens: [
      phone(
        "hapaxy-question",
        "today’s question",
        "hapaxy's question screen: 'Name an animal that would be terrible at keeping secrets', with the answer quokka typed in. Demo data.",
        1132,
      ),
      phone(
        "hapaxy-reveal",
        "the reveal",
        "hapaxy's reveal screen: the answer Quokka marked Singular, plus 150 points, with a stamp. Demo data.",
        1132,
      ),
      phone(
        "hapaxy-stamp",
        "a rare answer",
        "hapaxy's stamp moment on a red burst: 'almost nobody would say quokka'. Demo data.",
        1132,
      ),
      phone(
        "hapaxy-home",
        "home",
        "hapaxy's home screen with a streak tracker, the day's question and the person's communities. Demo data.",
        1132,
      ),
    ],
    sections: [
      {
        title: "Answers are checked on the server",
        body: "The answer lists stay on the server, so they can’t be looked up in the page. The server matches answers, suggests a spelling only when that spelling is itself a valid answer, and refuses gibberish.",
      },
      {
        title: "Limits that hold when everyone taps at once",
        body: "Saves wait in one line behind a Postgres advisory lock, so limits like ten questions a day hold under load. I tried letting saves clash and retry first: on a busy computer, 10 of 30 new guests got an error.",
      },
      {
        title: "Guests first",
        body: "Anyone can answer straight away as a guest. After the first stamp, hapaxy offers to sign in to keep it; signing in turns the guest into an account, or moves the answers to the account that person already has.",
      },
    ],
    lesson:
      "I serialised saves with a Postgres lock after the retry approach failed for a third of new guests under load.",
  },
  {
    id: "tiny-town",
    name: "Tiny Town",
    headline: "Thirty people. One day. Follow anyone.",
    tagline:
      "A Python simulation records the day. A separate replay lets you walk through it.",
    tint: "mint",
    preview: {
      src: "/projects/tiny-town-day.png",
      nightSrc: "/projects/tiny-town-night.png",
      srcSet:
        "/projects/tiny-town-day-480.webp 480w, /projects/tiny-town-day-960.webp 960w, /projects/tiny-town-day-1440.webp 1440w",
      nightSrcSet:
        "/projects/tiny-town-night-480.webp 480w, /projects/tiny-town-night-960.webp 960w, /projects/tiny-town-night-1440.webp 1440w",
      alt: "Tiny Town's pixel village with thirty residents, cottages, and replay controls",
      note: "Demo replay · mock decisions",
    },
    summary: "A pixel town where 30 residents follow their own routines.",
    overview:
      "A pixel-world simulation of 30 residents. The public demo replays a day of routines with mock decisions.",
    contribution:
      "I built the Python simulation and the Phaser replay interface. You can follow a resident and move through the day.",
    role: "Personal experiment",
    stack: ["Python", "TypeScript", "Phaser"],
    status: "Public demo",
    link: "https://github.com/khushi09-oss/jev-town",
    demo: "https://khushi09-oss.github.io/jev-town/",
    sections: [
      {
        title: "A day in a small town",
        body: "Thirty residents eat, work, rest, socialise and wander through a pixel village. I wanted someone visiting the demo to be able to follow one resident and inspect a day, rather than just watch the whole town from a distance.",
      },
      {
        title: "Simulation and replay have different jobs",
        body: "I built the simulation in Python and the replay interface in TypeScript with Phaser. The simulation records what happened; the interface lets you move through that record and follow a resident.",
      },
      {
        title: "A demo you can explore straight away",
        body: "The public demo replays a saved run with mock decisions. You can explore the same day without starting a model or waiting for a fresh simulation, while the Python simulation remains separate from the browser replay.",
      },
    ],
    lesson:
      "I separated the simulation from the replay so people can explore the same day without running the simulation again.",
  },
  {
    id: "github-mcp",
    name: "GitHub MCP",
    headline: "Let an assistant read a repo. One commit at a time.",
    tagline:
      "Read-only tools that pin every file an assistant reads to the same commit.",
    tint: "butter",
    cover: wide("github-mcp-cover", "", ""),
    screens: [
      wide(
        "github-mcp-pinned",
        "pinned to one commit",
        "GitHub MCP resolves HEAD to one commit, then reads lines 1 to 7 of app/settings.py at that commit with a link to the exact lines",
      ),
      wide(
        "github-mcp-imports",
        "imports, mapped",
        "GitHub MCP's import diagram links three files in a made-up repository to the pydantic module, each import tagged with its line number",
      ),
      wide(
        "github-mcp-migration",
        "two migration rules",
        "GitHub MCP flags a deprecated Pydantic validator import and a moved BaseSettings import, next to the repository's listed dependencies",
      ),
    ],
    summary: "Tools for an AI assistant to explore a GitHub repository.",
    overview:
      "A read-only MCP server for exploring a GitHub repository from an AI assistant. Files and citations stay tied to one commit.",
    contribution:
      "I built the Python tools for browsing files, inspecting imports and generating architecture diagrams.",
    role: "Personal project",
    stack: ["Python", "MCP", "Source analysis"],
    status: "Open source",
    link: "https://github.com/khushi09-oss/github-mcp",
    sections: [
      {
        title: "One explanation, one version of the code",
        body: "An assistant can read several files while explaining a repository. If those reads come from different commits, the explanation can connect code that never existed together. I resolve the revision first and keep subsequent reads tied to it.",
      },
      {
        title: "Tools for following the code",
        body: "I built Python tools for browsing repository files, inspecting imports and generating architecture diagrams. The server is read-only and runs locally through an MCP-compatible AI client; the client supplies the assistant, while the server supplies repository context.",
      },
      {
        title: "From a file to a claim",
        body: "Keeping a file and commit together makes the source easier to check: the filename and revision show exactly which code an explanation came from.",
      },
    ],
    lesson:
      "I pin file reads to one commit so the assistant works from a consistent version of the repository, even when an explanation uses several files.",
  },
  {
    id: "galilearn",
    name: "GaliLearn",
    headline: "Machine learning, mapped as planets.",
    tagline:
      "See what to learn first. Grading stays on the server.",
    tint: "sky",
    screens: [
      wide(
        "galilearn-welcome",
        "the welcome",
        "GaliLearn's welcome page: “Understand machine learning, one idea at a time.” above a Start learning button, on a starfield with painted planets",
      ),
      wide(
        "galilearn-lesson",
        "lesson one",
        "GaliLearn's first lesson card asks how many minutes a new 7 km ride will take, then shows that a line through past trips is a model and the guess was a prediction",
      ),
    ],
    summary: "An ML study app built around a map of connected concepts.",
    overview:
      "An ML study app in development. Concepts form a map of planets, connected to lessons, quizzes and spaced reviews.",
    contribution:
      "I’m building the interface and backend, including concept ordering and server-side grading.",
    role: "Personal product",
    stack: ["React", "TypeScript", "Workers", "D1"],
    status: "In development",
    sections: [
      {
        title: "Seeing what to learn first",
        body: "ML topics depend on one another, but a list of lessons can hide those connections. I’m using a map of planets to make the concept order visible and connect each topic to its lessons, quizzes and spaced reviews.",
      },
      {
        title: "The interface and the learning backend",
        body: "I’m building the interface in React and TypeScript, with Cloudflare Workers and D1 behind the learning app. The map is meant to be useful navigation: a way to choose a topic and understand where it fits.",
      },
      {
        title: "Grading stays on the server",
        body: "The browser sends the learner’s answer and displays the result. Answer keys and grading stay on the server so changing browser state is not enough to award progress.",
      },
    ],
    lesson:
      "I kept grading on the server so scores come from the answer key, rather than browser state.",
  },
  {
    id: "inkfield",
    name: "Inkfield",
    headline: "Fields out of invoices. Rules first.",
    tagline:
      "A schema says what to pull out. A model helps only when you ask it to.",
    tint: "peach",
    screens: [
      wide(
        "inkfield-fields",
        "page to fields",
        "Inkfield links a made-up invoice to the fields it read: invoice number, invoice date, due date, currency and a total of EUR 168.00",
      ),
      wide(
        "inkfield-checking",
        "check every field",
        "Inkfield's review card: reading progress, the EUR 168.00 total, five fields to check, and a dotted underline marking what AI filled in",
      ),
      wide(
        "inkfield-details",
        "the line items",
        "Inkfield shows the seller, buyer, two line items and the subtotal and total it read, each with the page it came from",
      ),
    ],
    summary:
      "Describe what to pull out of a document, then read it from invoices and PDFs.",
    overview:
      "A schema-driven document extraction platform, at an early stage. You describe what to extract as a schema, upload documents, and a background worker reads digital PDFs and fills the fields.",
    contribution:
      "I’m building the API, the worker and the web page: versioned schemas, uploads, PDF text reading, rule-based invoice fields and an optional Gemini fallback.",
    role: "Personal project",
    stack: ["Python", "FastAPI", "PostgreSQL", "React"],
    status: "Open source, early",
    link: "https://github.com/khushi09-oss/inkfield",
    sections: [
      {
        title: "One tool for many kinds of document",
        body: "Tools built for one document type don’t carry over to the next. In Inkfield the schema says what to extract, so the same pipeline can serve invoices, receipts or forms.",
      },
      {
        title: "Rules first, a model only when asked",
        body: "Simple rules find invoice fields in digital PDFs. Gemini is off by default and fills only the fields the rules missed, when you press a button, on made-up documents.",
      },
      {
        title: "Still early",
        body: "OCR for scans and photos, and correcting line items, aren’t built yet. There’s no login, so it runs on your own computer with made-up documents.",
      },
    ],
    lesson:
      "Rules fill fields first; a language model is called only for what they miss, and only when someone asks.",
  },
];

/** The screens a project shows on the home page and its case study: phone captures, or wide ones in a laptop. */
export function shots(project: Project): { kind: "phone" | "laptop"; screens: Screen[] } {
  if (project.screens?.length)
    return {
      kind: project.screens[0].width < 1000 ? "phone" : "laptop",
      screens: project.screens,
    };
  const preview = project.preview!;
  const sizes = (name: string) =>
    `/projects/${name}-480.webp 480w, /projects/${name}-960.webp 960w, /projects/${name}-1440.webp 1440w`;
  return {
    kind: "laptop",
    screens: [
      { src: "/projects/tiny-town-day-1440.webp", srcSet: sizes("tiny-town-day"), alt: preview.alt, caption: "day", width: 1440, height: 900 },
      { src: "/projects/tiny-town-night-1440.webp", srcSet: sizes("tiny-town-night"), alt: "Tiny Town's pixel village at night", caption: "night", width: 1440, height: 900 },
    ],
  };
}
