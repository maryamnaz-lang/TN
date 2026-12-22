"use client";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

/* Back returns to the screen you were on (Maryam 22 Dec 2026).
   Every back control in the app goes through here: it steps back in the browser's own
   history when the previous screen was in this app, so the platform arrow and the browser
   back button always land on the same page. The fixed href is only the fallback for a page
   opened directly (a pasted link, a new tab), where there is nothing to go back to. */
const KEY = "p0-nav";
const read = (): string[] => {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch { return []; }
};
const write = (a: string[]) => { try { sessionStorage.setItem(KEY, JSON.stringify(a.slice(-50))); } catch {} };

/* Mounted once in the root layout: keeps a stack of visited paths for this tab. */
let popped = false; // set by the browser's own back/forward, so a link click is never miscounted
export function NavTracker() {
  const path = usePathname() || "";
  useEffect(() => {
    const on = () => { popped = true; };
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  useEffect(() => {
    const a = read();
    if (a[a.length - 1] !== path) {
      if (popped && a[a.length - 2] === path) a.pop(); // stepped back one screen
      else a.push(path);
      write(a);
    }
    popped = false;
  }, [path]);
  return null;
}

/* True when the screen before this one was in this app. */
export const canGoBack = () => read().length > 1;

export function useGoBack() {
  const router = useRouter();
  return (fallback: string) => (canGoBack() ? history.back() : router.push(fallback));
}

/* The back arrow: a real link (so it can still open in a new tab) that steps back in history. */
export function BackLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const back = useGoBack();
  const onClick = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    back(href);
  };
  return <Link href={href} className={className} aria-label="Back" onClick={onClick}>{children}</Link>;
}
