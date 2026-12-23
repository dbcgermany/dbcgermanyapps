"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False on the server and for the browser's first render, true after that.
 * For anything the server and the browser work out differently: the time, or
 * names that come from the browser's own language data.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false
  );
}
