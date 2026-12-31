"use client";

import { useSyncExternalStore } from "react";
import { projects } from "@/content/projects";

/** The open project lives in the address (#bottleneck), so it can be shared as a link. */
const listen = (f: () => void) => { addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); };
const read = () => decodeURIComponent(location.hash.slice(1));

export function useOpenProject() {
  const slug = useSyncExternalStore(listen, read, () => "");
  return projects.find((p) => p.slug === slug) ?? null;
}
export const openProject = (slug: string) => { location.hash = slug; };
export const closeProject = () => {
  history.replaceState(null, "", "#projects");
  dispatchEvent(new HashChangeEvent("hashchange"));
};
