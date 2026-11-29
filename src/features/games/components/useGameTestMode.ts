'use client';
import { useSyncExternalStore } from 'react';
import { gameTestEnabled } from '../testMode';

// The profile is fixed for the life of a document. A toggle reloads the page.
const subscribe = () => () => {};
export function useGameTestMode() {
  return useSyncExternalStore(subscribe, gameTestEnabled, () => false);
}
