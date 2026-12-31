import { Blocks } from "lucide-react";
import {
  siDocker, siDotnet, siFastapi, siGithubactions, siHaskell, siOpenjdk, siPandas, siPostgresql, siPython,
  siReact, siScikitlearn, siScipy, siSqlalchemy, siSqlite, siTailwindcss, siTypescript, siUnity, siVite, siVitest,
} from "simple-icons";

/** Add an icon: import it from simple-icons (see simpleicons.org) and give it a short name here. */
const icons: Record<string, { path: string }> = {
  docker: siDocker, dotnet: siDotnet, fastapi: siFastapi, actions: siGithubactions, haskell: siHaskell, java: siOpenjdk,
  pandas: siPandas, postgresql: siPostgresql, python: siPython, react: siReact, sklearn: siScikitlearn, scipy: siScipy,
  sqlalchemy: siSqlalchemy, sqlite: siSqlite, tailwind: siTailwindcss, typescript: siTypescript, unity: siUnity, vite: siVite, vitest: siVitest,
};

export function TechIcon({ name }: { name?: string }) {
  const icon = name && icons[name];
  if (!icon) return <Blocks size={18} aria-hidden="true" className="shrink-0" />;
  return <svg viewBox="0 0 24 24" className="size-[1.125rem] shrink-0" fill="currentColor" aria-hidden="true"><path d={icon.path} /></svg>;
}

export const iconPath = (name?: string) => (name ? icons[name]?.path : undefined);
