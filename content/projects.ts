/**
 * EDIT ME: every project on the site comes from this one file.
 *
 * To add a project, copy the block below into the list, fill it in and save.
 * The hero, the cards, the filters and the detail pages all update themselves.
 *
 *  {
 *    slug: "my-app",                     // short, lowercase, no spaces
 *    name: "My app",
 *    kind: "Web app",                    // shown on the card
 *    categories: ["web"],                // web, mobile, ai, website, other
 *    year: "2027",
 *    tagline: "What it does, in one sentence.",
 *    finding: "The one result worth remembering.",
 *    ground: "#17324a", accent: "#7cc4ff",
 *    formation: "scatter",               // the shape the dots make, see lib/formations.ts
 *    caption: "What the dots are showing.",
 *    image: { src: "projects/my-app.webp", alt: "What the screenshot shows", w: 1440, h: 900 },
 *    tech: ["TypeScript", "React"],
 *    live: "https://...", code: "https://github.com/...",
 *    story: ["A paragraph or two about it."],
 *    checked: ["How you know it works."],
 *    limits: ["What it can't do."],
 *    gallery: [],
 *  },
 *
 * Screenshots go in /public/projects.
 */

import type { FormationId } from "@/lib/formations";

export type Category = "web" | "mobile" | "ai" | "website" | "other";

/** Filter buttons. One with no projects stays hidden until it has some. */
export const categories: { id: Category; label: string }[] = [
  { id: "web", label: "Web apps" },
  { id: "mobile", label: "Mobile apps" },
  { id: "ai", label: "AI projects" },
  { id: "website", label: "Websites" },
  { id: "other", label: "Games and languages" },
];

export type Shot = { src: string; alt: string; w: number; h: number };

export type Project = {
  slug: string;
  name: string;
  kind: string;
  categories: Category[];
  year: string;
  tagline: string;
  finding: string;
  ground: string;
  accent: string;
  formation: FormationId;
  caption: string;
  image?: Shot;
  tech: string[];
  live?: string;
  liveLabel?: string;
  code?: string;
  /** Shows the BOLI editor in place of a screenshot. */
  playground?: boolean;
  note?: string;
  story: string[];
  checked: string[];
  limits: string[];
  gallery: Shot[];
};

export const projects: Project[] = [
  {
    slug: "bottleneck",
    name: "Bottleneck",
    kind: "Crowd simulator",
    categories: ["web"],
    year: "2026",
    tagline: "Draw a venue, watch where its crowd gets dangerous, and find the one change that helps most.",
    finding: "In the nightclub, widening one door by a meter cut the time people spent in danger by 85%.",
    ground: "#0d3a34",
    accent: "#5fe0c0",
    formation: "crowd",
    caption: "Everyone wants the same door. Click or tap a wall to open another.",
    image: { src: "projects/bottleneck-fix.webp", alt: "Bottleneck showing a nightclub crowd packed against one door, with the best fix listed beside it", w: 1440, h: 900 },
    tech: ["TypeScript", "React", "Canvas", "Web Workers"],
    live: "https://abhichiu-dotcom.github.io/bottleneck/",
    code: "https://github.com/abhichiu-dotcom/bottleneck",
    story: [
      "Every person is simulated separately, 100 times a second. Nobody tells the crowd to jam. It happens because people react to each other.",
      "Then the app looks for a fix. It tries wider doors, new exits, barriers and better directions on the same simulated people, so any difference comes from the change and not from who turned up.",
    ],
    checked: [
      "The winning fix is judged on eight new crowds that had no part in choosing it.",
      "Flow through doors is compared with published lab measurements. It runs from almost exact to 22% too low.",
    ],
    limits: [
      "It's a learning tool and can't certify that a real venue is safe.",
      "It leaves out falls, stairs, wheelchairs, children and groups who stay together.",
    ],
    gallery: [
      { src: "projects/bottleneck-church.webp", alt: "A church where one service lets out as the next one arrives", w: 1440, h: 900 },
      { src: "projects/bottleneck-nightclub.webp", alt: "The nightclub plan with 420 people and three exits", w: 1440, h: 900 },
    ],
  },
  {
    slug: "vitrane",
    name: "Vitrane",
    kind: "Online 3D game",
    categories: ["other"],
    year: "2026",
    tagline: "Your motorcycle pours a wall of glass behind it. Stay off everyone's glass, and make them hit yours.",
    finding: "In a five-minute stress test, 60 simulated players lost connection 344 times. Every one got their seat and score back.",
    ground: "#20303f",
    accent: "#d3f26a",
    formation: "riders",
    caption: "Four riders, four walls of glass. Nothing here is scripted, so wait for a crash.",
    image: { src: "projects/vitrane-walls.webp", alt: "A green motorcycle threading between a white and a violet wall of glass in a rain-wet arena at dusk", w: 1440, h: 787 },
    tech: ["TypeScript", "Three.js", "React", "Node.js", "WebSockets", "PostgreSQL"],
    live: "https://vitrane.onrender.com",
    liveLabel: "Play the game",
    code: "https://github.com/abhichiu-dotcom/vitrane",
    note: "It runs on a free server, so the first visit can take a minute to wake up.",
    story: [
      "Most light-trail games turn in right angles. I wanted one where you lean into a corner, so the walls curve, the gaps close slowly, and getting out of a bad line takes some actual riding.",
      "The hard part was the network. Your bike has to answer the moment you press a key, but only the server decides where everyone is, who crashed and who scored. So the game guesses ahead, checks itself against the server, and tries to fix its mistakes before you notice them.",
      "Up to eight people can ride at once, in Arcade, Classic or teams, and computer riders take the empty seats. The bikes, the arenas and the music were all made for this game.",
    ],
    checked: [
      "84 automated tests cover the rules, whole matches, accounts, bad connections and people trying to break it.",
      "I ran 160 simulated riders in 20 matches at once on one machine. The server used about a fifth of one processor core.",
    ],
    limits: [
      "Most of the testing was with simulated players. A real crowd will find things they didn't.",
      "Accounts aren't permanent yet, so your level can reset when the server restarts.",
      "It has touch controls, but I've only tested it properly on a computer.",
    ],
    gallery: [
      { src: "projects/vitrane-crash.webp", alt: "A rider breaking into orange and yellow shards after hitting a wall", w: 960, h: 600 },
      { src: "projects/vitrane-moonlight.webp", alt: "A green motorcycle leaning through a moonlit arena, glass flowing out behind it", w: 960, h: 600 },
    ],
  },
  {
    slug: "datapulse",
    name: "DataPulse",
    kind: "Data analysis app",
    categories: ["web", "ai"],
    year: "2026",
    tagline: "Upload a spreadsheet. It cleans the data, tests the patterns, trains models and tells you how far to trust each one.",
    finding: "In the sample data, 66 pairs of columns were tested. Only 29 links survived the check for luck.",
    ground: "#122a5c",
    accent: "#82b1ff",
    formation: "columns",
    caption: "Each burst is one column of a dataset, drawn as its own distribution.",
    image: { src: "projects/datapulse-landing.webp", alt: "DataPulse home page with the headline See what your data says, and how sure to be", w: 1440, h: 900 },
    tech: ["Python", "FastAPI", "scikit-learn", "pandas", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Docker"],
    live: "https://datapulse-jzss.onrender.com",
    code: "https://github.com/abhichiu-dotcom/datapulse",
    note: "The demo runs on a free server, so the first visit can take a minute to wake up.",
    story: [
      "Plenty of analytics demos stop at a chart and an accuracy score. DataPulse is built around the question that comes next: would this hold up?",
      "It covers the whole path from a raw file to a forecast. Every cleaning step can be undone, models are compared on the same folds, and each prediction comes with a range.",
    ],
    checked: [
      "Test data never touches preprocessing. One test multiplies it by 1,000 and confirms the model doesn't change.",
      "Its 90% ranges are measured on data the model hasn't seen, and the app reports how often they were right.",
    ],
    limits: [
      "The free demo forgets uploads when it sleeps, so don't use private data.",
      "Training in the demo takes two to three minutes.",
    ],
    gallery: [
      { src: "projects/datapulse-results.webp", alt: "Model comparison with fold scores, a confusion matrix and an ROC curve", w: 1440, h: 1330 },
      { src: "projects/datapulse-forecast.webp", alt: "A 30-day forecast of bike rentals with a 90% range", w: 1440, h: 1100 },
      { src: "projects/datapulse-patterns.webp", alt: "Column pairs ranked by how strongly they are linked", w: 1440, h: 900 },
    ],
  },
  {
    slug: "fine-print",
    name: "Fine Print",
    kind: "Contract reader",
    categories: ["web", "ai"],
    year: "2026",
    tagline: "Paste a lease or an app's terms, in one of dozens of languages, and see the clauses worth arguing about.",
    finding: "It found 73% of the clauses legal experts had marked, in terms from 41 companies it had never seen.",
    ground: "#4a4310",
    accent: "#f4d95c",
    formation: "text",
    caption: "Most of a contract is routine. The yellow and red lines are the ones to read twice.",
    image: { src: "projects/fine-print-lease.webp", alt: "A Spanish lease with risky clauses highlighted and explained in English", w: 1440, h: 900 },
    tech: ["TypeScript", "React", "Python", "scikit-learn"],
    live: "https://abhichiu-dotcom.github.io/fine-print/",
    code: "https://github.com/abhichiu-dotcom/fine-print",
    story: [
      "Paste a document and Fine Print marks the one-sided clauses, explains each in plain words and, for leases, gives you a question to ask before you sign.",
      "It also reads leases in other languages. The marks stay on the original words, and the explanations can come back in a language you choose. The document never leaves your browser.",
    ],
    checked: [
      "The model learned from 59 companies' terms, then was scored on 41 others.",
      "70% of its marks matched the experts. The full table, clause by clause, is on GitHub.",
    ],
    limits: [
      "It isn't legal advice, and it misses things.",
      "Leases use written patterns, and I had no marked leases to score them on. So there's no accuracy number for those.",
    ],
    gallery: [],
  },
  {
    slug: "feed-lab",
    name: "Feed Lab",
    kind: "Interactive research",
    categories: ["web"],
    year: "2026",
    tagline: "Which version of you is your feed learning from, the one at 1 p.m. or the one at 1 a.m.?",
    finding: "My main prediction failed. Of 76 people, 32 scrolled longer at night and 29 scrolled longer by day.",
    ground: "#2b2673",
    accent: "#b3a4ff",
    formation: "daynight",
    caption: "In my example, night is 20% of the times you open the app but 67% of the time you spend there.",
    image: { src: "projects/feed-lab-feed.webp", alt: "A small feed beside bars showing how much the 1 a.m. session shapes what comes next", w: 1280, h: 860 },
    tech: ["TypeScript", "React", "Vite"],
    live: "https://abhichiu-dotcom.github.io/feed-lab/",
    code: "https://github.com/abhichiu-dotcom/feed-lab",
    story: [
      "Apps that learn from watch time treat every second as a vote. If you scroll longer when you're worn out, your most tired moments get the most votes.",
      "Feed Lab lets you scroll a small feed by day and by night, then change what counts as a vote and watch it relearn. It goes with a research paper I'm writing.",
    ],
    checked: [
      "I wrote down seven predictions, then surveyed 93 people about their real habits.",
      "One held up clearly: people with longer nights also had more late bedtimes.",
    ],
    limits: [
      "The survey was people who chose to answer a shared link in late December, guessing at their own time.",
      "It demonstrates an idea. It isn't evidence about any real app.",
    ],
    gallery: [
      { src: "projects/feed-lab-survey.webp", alt: "What 93 people said, one prediction at a time", w: 1440, h: 960 },
      { src: "projects/feed-lab-semester.webp", alt: "Two feeds with different rules compared over fourteen weeks", w: 1440, h: 960 },
    ],
  },
  {
    slug: "second-take",
    name: "Second Take",
    kind: "Rehearsal tool",
    categories: ["web", "ai"],
    year: "2026",
    tagline: "Record the same lines twice and hear what changed: emotion, pitch, emphasis, pace and pauses.",
    finding: "Given two clips from an actor it had never heard, it was right 87% of the time about which had more of an emotion.",
    ground: "#6a2f0a",
    accent: "#ffa15c",
    formation: "takes",
    caption: "The same four phrases, performed twice. The second take is slower, and it still lines up.",
    image: { src: "projects/second-take-compare.webp", alt: "Two recordings lined up phrase by phrase, with the emotion of one phrase compared", w: 1440, h: 1000 },
    tech: ["TypeScript", "React", "Web Workers", "Python"],
    live: "https://abhichiu-dotcom.github.io/second-take/",
    code: "https://github.com/abhichiu-dotcom/second-take",
    story: [
      "Perform a monologue twice and something changes. The hard part is saying what. Most voice tools chart one recording. This one joins two, so any line can sit next to itself.",
      "The pitch tracking, syllable finding and alignment are all written in TypeScript with no audio libraries. Recordings stay in the browser.",
    ],
    checked: [
      "The first version labeled each clip by itself, and fell apart on new datasets. It had partly learned the microphone.",
      "This version only reads the difference between two takes. It scored 82% to 90% on three sets of recordings from people it had never heard.",
    ],
    limits: [
      "Naming the exact emotion is much harder. It manages that 37% to 49% of the time, against 17% for guessing.",
      "Music, echo and other people talking will confuse it.",
    ],
    gallery: [],
  },
  {
    slug: "ares-sols",
    name: "ARES Sols 2038",
    kind: "Unity game",
    categories: ["other"],
    year: "2026",
    tagline: "A dust storm hits your base on Mars. Decide what to keep running so your crew survives ten sols.",
    finding: "Made in one weekend at the NASA Space Apps Challenge in Chicago. I was team lead.",
    ground: "#5e1f1a",
    accent: "#ff8f78",
    formation: "mars",
    caption: "The storms in the game come from real ones, like the storm that ended the Opportunity mission in 2018.",
    image: { src: "projects/ares-decision.webp", alt: "Sol 1 of the game: base systems, crew health and three choices as a storm approaches", w: 1860, h: 1050 },
    tech: ["Unity", "C#"],
    live: "https://eliladd.github.io/Ignition-Point/",
    liveLabel: "Play the game",
    code: "https://github.com/eliladd/Ignition-Point",
    story: [
      "Power is running low and the sky is going dark. Each sol, a Martian day, you choose which systems stay on, and the game shows the NASA source behind what happens next.",
      "I led team Ignition Point: I split up the work, kept development on track and led the final presentation to the judges. I made it with Elijah Ladd and Emmanuel Kyei Frimpong.",
    ],
    checked: ["The science in the game links to the NASA pages it came from."],
    limits: ["It's a hackathon build made in a weekend, and it's a large download. Play it on a computer."],
    gallery: [{ src: "projects/ares-result.webp", alt: "The result of a choice, with a real NASA fact and its source", w: 1600, h: 750 }],
  },
  {
    slug: "boli",
    name: "BOLI",
    kind: "Programming language",
    categories: ["other"],
    year: "2026",
    tagline: "A programming language inspired by Hinglish, the mix of Hindi and English many of us grew up speaking.",
    finding: "It has 21 words, from agar (if) to khatam (end). You can write some and run it right here.",
    ground: "#5a1547",
    accent: "#ff94d2",
    formation: "boli",
    caption: "Boli is Hindi for a way of speaking.",
    tech: ["Haskell"],
    note: "The Haskell code isn't public yet.",
    playground: true,
    story: [
      "Almost every programming language assumes you think in English. BOLI starts from how a lot of people in India really talk, which is in two languages at once.",
      "It has functions, recursion, loops, lists and local variables. Handy extras, like lists in square brackets or a choice between many cases, are rewritten into a smaller core before anything runs, so the interpreter stays small.",
      "The original is written in Haskell, on top of the parsing library from Graham Hutton's book Programming in Haskell. The version on this page is a port that runs in your browser.",
    ],
    checked: [
      "It solves five well-known interview problems, including integer square root by binary search.",
      "The browser version was compared with the original on 30,026 programs, most of them random. Every answer and every error message matched.",
    ],
    limits: ["It works with whole numbers, true or false, and lists. There's no text yet.", "It stops at the first mistake it finds, and doesn't say which line it's on."],
    gallery: [],
  },
];
