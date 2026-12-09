"use client";

import { useEffect } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { markIntroDone } from "@/lib/intro";

// Error boundary for one section of the page. If a section throws while rendering
// (a browser feature missing, a bad bit of content, a library bug), only that section
// disappears; without this, any uncaught error replaces the whole site with Next's
// "This page couldn't load" screen.
function Report({ name, error }: { name: string; error: unknown }) {
  useEffect(() => {
    console.error(`[${name}] section failed and was hidden:`, error);
    // The hero waits for the preloader's "intro done" signal; never leave it waiting on a dead preloader.
    if (name === "Preloader") markIntroDone();
  }, [name, error]);
  return null;
}

function Fallback({ name }: { name: string }, { error }: ErrorInfo) {
  return <Report name={name} error={error} />;
}

export default catchError(Fallback);
