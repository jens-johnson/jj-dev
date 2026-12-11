/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                ██        ██                     ▄▄
 *                                ▀▀        ▀▀                     ██
 *                              ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                             ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * ███████████████████████████████████████ #composables/use-theme/composable.ts ████████████████████████████████████████
 *
 * Day/sunset/night theme state. The theme is persisted to localStorage and applied as a `data-theme` attribute on
 * <html>; useState keys the value so every caller shares one reactive source.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import type { IUseThemeReturn, TTheme } from './types';

// The ordered theme rotation, the localStorage key, and the default applied before any stored preference loads.
const THEMES: TTheme[] = ['day', 'sunset', 'night'];
const STORAGE_KEY: string = 'jj-theme';
const DEFAULT_THEME: TTheme = 'day';

/**
 * A composable exposing the active site theme plus helpers to set, cycle, and initialize it
 * @public
 * @function
 * @returns The reactive theme ref, the setter/cycler/initializer functions, and the ordered theme list
 */
export function useTheme(): IUseThemeReturn {
  /* ─── State ────────────────────────────────────────────────────────────────────────────────────────────────────── */

  /**
   * The shared reactive theme; useState keys it by 'theme' so every caller shares one source, and it must live inside
   * the composable function to have access to the Nuxt instance
   * @internal
   * @constant
   */
  const theme: Ref<TTheme> = useState<TTheme>('theme', (): TTheme => DEFAULT_THEME);

  /* ─── Methods ──────────────────────────────────────────────────────────────────────────────────────────────────── */

  /**
   * A utility method to apply a theme; sets the shared state, stamps `data-theme` on <html>, and persists the choice
   * to localStorage on the client
   * @internal
   * @function
   * @param next - The theme to apply
   */
  function setTheme(next: TTheme): void {
    // Set the shared state so every caller sees the new theme
    theme.value = next;

    // Stamp the attribute and persist the preference; both are client-only concerns
    if (import.meta.client) {
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // The theme can still change for this visit when storage is unavailable.
      }
    }
  }

  /**
   * A utility method to rotate to the next theme in order (day, sunset, night, and back to day)
   * @internal
   * @function
   */
  function cycleTheme(): void {
    // Find the active theme's position in the rotation
    const currentIndex: number = THEMES.indexOf(theme.value);

    // Advance one step, wrapping back to the start of the rotation
    const next: TTheme = THEMES[(currentIndex + 1) % THEMES.length] as TTheme;
    setTheme(next);
  }

  /**
   * Synchronizes Vue with the pre-paint theme, falling back to the default when nothing valid was applied
   * @internal
   * @function
   */
  function initTheme(): void {
    // Server renders have no persisted preference to read
    if (!import.meta.client) {
      return;
    }

    const applied: TTheme | undefined = document.documentElement.dataset.theme as TTheme | undefined;
    theme.value = applied && THEMES.includes(applied) ? applied : DEFAULT_THEME;
  }

  /* ─── Return ───────────────────────────────────────────────────────────────────────────────────────────────────── */

  return {
    theme,
    setTheme,
    cycleTheme,
    initTheme,
    THEMES,
  };
}
