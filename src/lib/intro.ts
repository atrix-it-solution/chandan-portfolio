"use client";

// Shared "intro finished" signal between the preloader and the hero.
const state = { done: false };

export function isIntroDone() {
  return state.done;
}

export function onIntroDone(cb: () => void) {
  if (state.done) {
    cb();
    return () => {};
  }
  window.addEventListener("intro:done", cb, { once: true });
  return () => window.removeEventListener("intro:done", cb);
}

export function markIntroDone() {
  if (state.done) return;
  state.done = true;
  window.dispatchEvent(new Event("intro:done"));
}
