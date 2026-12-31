/**
 * EDIT ME: everything on the site except the projects.
 * Projects live next door, in content/projects.ts.
 */

export const site = {
  name: "Abhishek Sharma",
  role: "Developer",
  /** The public address of the site. Used for search engines and link previews. */
  url: "https://abhichiu-dotcom.github.io",
  description:
    "Abhishek Sharma builds web apps, simulations and small machine learning tools, and publishes how well each one works.",

  /** Shown at the top of the page. Set to null to hide it. */
  status: "Looking for software and data internships" as string | null,

  headline: ["I build apps", "that show", "their work."],
  intro:
    "I'm Abhishek. I make web apps, simulations, games and, this year, a programming language. I also publish how well they work and where they don't.",

  /** Set to an address to show an email button in the contact section. null hides it. */
  email: "abhichiu@gmail.com" as string | null,
  socials: [
    { label: "GitHub", handle: "abhichiu-dotcom", href: "https://github.com/abhichiu-dotcom" },
    { label: "LinkedIn", handle: "abhishek-sharma", href: "https://www.linkedin.com/in/abhishek-sharma-289516344/" },
    // Add more here, for example:
    // { label: "Instagram", handle: "your.handle", href: "https://www.instagram.com/your.handle/" },
  ],

  /** Put a photo in /public and write its path here, then run the build. null hides it. */
  photo: "abhishek.webp" as string | null,

  /** Turn whole sections off with false. */
  sections: { experience: false },

  /** The first projects get a full-screen scene each. Any after that go in a compact grid below. */
  fullScreenProjects: 8,
};

export const about = {
  title: "I like finding out I was wrong before anyone else does.",
  paragraphs: [
    "I've been building for the web since 2020: sites for local vendors, a translation app, and a tool that helps delivery riders split their deliveries by area. These days it's mostly simulations and small machine learning models.",
    "What I enjoy most is taking something fuzzy, like whether a room is safe or a lease is fair, and turning it into a thing you can poke at until it makes sense.",
    "Then I try to break it. I test on data it has never seen, compare it with real measurements, and put the results on the page, good or bad.",
  ],
  /** Each principle needs evidence from a project. `project` is a slug from projects.ts. */
  principles: [
    {
      title: "Say how sure you are",
      text: "Fine Print was scored on 41 companies it had never seen. The app's page lists what it catches and what it misses, one kind of clause at a time.",
      project: "fine-print",
    },
    {
      title: "Publish the miss",
      text: "Feed Lab rests on people scrolling longer at night. I asked 93 people, and it wasn't clearly true. That result has its own page in the app.",
      project: "feed-lab",
    },
    {
      title: "Leave people's data alone",
      text: "Bottleneck, Fine Print, Feed Lab and Second Take run entirely in the browser. Leases, recordings and floor plans never leave the device.",
      project: "second-take",
    },
  ],
};

/**
 * Skills. `icon` is a name from components/TechIcon.tsx (optional).
 * `usedIn` lists project slugs, which light up when someone picks the skill.
 * An empty group stays hidden, so "Mobile development" appears once it has an item.
 */
export type Skill = { name: string; icon?: string; usedIn: string[] };

export const skills: { group: string; items: Skill[] }[] = [
  {
    group: "Languages",
    items: [
      { name: "TypeScript", icon: "typescript", usedIn: ["bottleneck", "datapulse", "fine-print", "feed-lab", "second-take", "vitrane"] },
      { name: "Python", icon: "python", usedIn: ["datapulse", "fine-print", "second-take"] },
      { name: "Haskell", icon: "haskell", usedIn: ["boli"] },
      { name: "C#", icon: "dotnet", usedIn: ["ares-sols"] },
      { name: "Java", icon: "java", usedIn: [] },
    ],
  },
  {
    group: "Frontend",
    items: [
      { name: "React", icon: "react", usedIn: ["bottleneck", "datapulse", "fine-print", "feed-lab", "second-take", "vitrane"] },
      { name: "Vite", icon: "vite", usedIn: ["bottleneck", "datapulse", "fine-print", "feed-lab", "second-take", "vitrane"] },
      { name: "Three.js", icon: "three", usedIn: ["vitrane"] },
      { name: "Tailwind CSS", icon: "tailwind", usedIn: ["datapulse"] },
      { name: "Web Workers", usedIn: ["bottleneck", "fine-print", "second-take"] },
    ],
  },
  {
    group: "Backend",
    items: [
      { name: "Node.js", icon: "node", usedIn: ["vitrane"] },
      { name: "WebSockets", usedIn: ["vitrane"] },
      { name: "FastAPI", icon: "fastapi", usedIn: ["datapulse"] },
      { name: "SQLAlchemy", icon: "sqlalchemy", usedIn: ["datapulse"] },
    ],
  },
  { group: "Mobile development", items: [] },
  {
    group: "Databases",
    items: [
      { name: "PostgreSQL", icon: "postgresql", usedIn: ["datapulse", "vitrane"] },
      { name: "SQLite", icon: "sqlite", usedIn: ["datapulse", "vitrane"] },
    ],
  },
  {
    group: "AI and automation",
    items: [
      { name: "scikit-learn", icon: "sklearn", usedIn: ["datapulse", "fine-print"] },
      { name: "pandas", icon: "pandas", usedIn: ["datapulse"] },
      { name: "SciPy", icon: "scipy", usedIn: ["datapulse"] },
      { name: "GitHub Actions", icon: "actions", usedIn: ["bottleneck", "datapulse", "fine-print", "feed-lab", "second-take"] },
    ],
  },
  {
    group: "Developer tools",
    items: [
      { name: "Docker", icon: "docker", usedIn: ["datapulse"] },
      { name: "Vitest", icon: "vitest", usedIn: ["bottleneck", "datapulse", "fine-print", "feed-lab", "second-take"] },
      { name: "Unity", icon: "unity", usedIn: ["ares-sols"] },
    ],
  },
];

export type Entry = { when: string; title: string; where: string; text?: string };

/** Optional. Turn it on with sections.experience above. */
export const experience: { group: string; items: Entry[] }[] = [
  {
    group: "Work",
    items: [
      { when: "2020 to 2026", title: "Freelance web and app developer", where: "Independent", text: "Websites and apps for local vendors." },
    ],
  },
  {
    group: "Recognition",
    items: [
      { when: "2026", title: "Team lead, NASA Space Apps Challenge", where: "Chicago", text: "Led team Ignition Point, which made ARES Sols 2038 over one weekend." },
    ],
  },
];

export const contact = {
  title: "Got a hard question and a messy dataset?",
  text: "Or an internship, a project, or an app of mine that broke in an interesting way. Email is the best way to reach me.",
};
