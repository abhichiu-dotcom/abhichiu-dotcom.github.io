# Abhishek Sharma's portfolio

One crowd of dots that rearranges itself into each project. Built with Next.js, React, TypeScript, Tailwind CSS, Framer Motion and Lucide.

## Change what it says

| To change | Edit |
|---|---|
| Projects, screenshots, links, filters | `content/projects.ts` |
| Example programs in the BOLI playground | `content/boliExamples.ts` |
| Name, bio, email, social links, photo, skills, experience | `content/site.ts` |

**Add a project:** copy the example at the top of `content/projects.ts`, fill it in, and put its screenshot in `public/projects`. The hero, cards, filters and detail pages update themselves. Order in the file is order on the page, and the first eight appear in the hero.

**Hide the experience section:** set `experience: false` under `sections` in `content/site.ts`.

**Filters and skill groups with nothing in them stay hidden**, so "Mobile apps" and "Websites" appear as soon as a project uses them.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # writes the finished site to /out
```

## Put it online for free

1. Create a public GitHub repository called `abhichiu-dotcom.github.io` and upload this folder.
2. In the repository, open Settings, then Pages, and set the source to GitHub Actions.
3. The site appears at https://abhichiu-dotcom.github.io a few minutes later, and updates on every push.

Using another address? Change `url` in `content/site.ts`. The site expects to live at the top of its domain, not in a subfolder.

## How it's put together

```
content/                everything you'd want to edit
lib/formations.ts       the shapes the crowd can take
lib/crowd.ts            how the dots move, including the live crowd simulation
lib/boli.ts             BOLI's parser and interpreter, for the playground
components/             one file per section
```



Built with AI assistance.
