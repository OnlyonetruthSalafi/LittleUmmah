'use client';
import { useSyncExternalStore } from 'react';
import { gameStorage } from '../testMode';
import { useShop } from '../smoothie/store';
import { readLunch, RESTAURANT_KEY } from './model';

// Older restaurant versions kept their completed meals separately from the wallet.
function snapshot() {
  try { return readLunch(gameStorage().getItem(RESTAURANT_KEY)).eaten; }
  catch { return 0; }
}
function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => { if (!e.key || e.key === RESTAURANT_KEY) listener(); };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
export function useLunch() {
  const oldEaten = useSyncExternalStore(subscribe, snapshot, () => 0);
  const { shop } = useShop();
  return { eaten: Math.max(shop.mealsServed, oldEaten), oldEaten };
}
