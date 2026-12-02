import { Injectable, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'light' | 'dark' | 'auto';
export type ResolvedTheme = 'light' | 'dark';
export const BRAND_THEMES = ['forest', 'ocean', 'sunrise'] as const;
export type BrandTheme = typeof BRAND_THEMES[number];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private themeSubject = new BehaviorSubject<Theme>('light');
  private resolvedDarkSubject = new BehaviorSubject<boolean>(false);
  private readonly brandTheme = signal<BrandTheme>('forest');
  readonly palette = this.brandTheme.asReadonly();
  theme$ = this.themeSubject.asObservable();
  isDarkMode$ = this.resolvedDarkSubject.asObservable();

  private mediaQueryListener?: (e: MediaQueryListEvent) => void;

  constructor() {
    const savedTheme = this.readPreference('theme-mode') ?? this.readPreference('theme');
    const initialTheme: Theme = savedTheme === 'dark' || savedTheme === 'auto' ? savedTheme : 'light';
    const savedPalette = this.readPreference('prontoequipas.brand-theme');
    this.setPalette(BRAND_THEMES.find(palette => palette === savedPalette) ?? 'forest');
    this.setTheme(initialTheme);
  }

  setPalette(palette: BrandTheme) {
    this.brandTheme.set(palette);
    if (typeof document !== 'undefined') document.documentElement.dataset['brandTheme'] = palette;
    this.savePreference('prontoequipas.brand-theme', palette);
  }

  toggleTheme() {
    const nextTheme: Theme = this.resolvedDarkSubject.value ? 'light' : 'dark';
    this.setTheme(nextTheme);
  }

  isDarkMode(): boolean {
    return this.resolvedDarkSubject.value;
  }

  setTheme(theme: Theme) {
    this.themeSubject.next(theme);
    this.savePreference('theme-mode', theme);
    this.savePreference('theme', theme);

    if (theme === 'auto') {
      this.setupAutoTheme();
    } else {
      this.cleanupAutoListener();
      this.applyTheme(theme);
    }
  }

  private readPreference(key: string): string | null {
    try { return typeof localStorage === 'undefined' ? null : localStorage.getItem(key); }
    catch { return null; }
  }

  private savePreference(key: string, value: string) {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); }
    catch { /* The active appearance is still applied when storage is unavailable. */ }
  }

  private setupAutoTheme() {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const resolved: ResolvedTheme = mediaQuery.matches ? 'dark' : 'light';
    this.applyTheme(resolved);

    this.cleanupAutoListener();
    this.mediaQueryListener = (e: MediaQueryListEvent) => {
      if (this.themeSubject.value === 'auto') {
        this.applyTheme(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', this.mediaQueryListener);
  }

  private cleanupAutoListener() {
    if (typeof window !== 'undefined' && this.mediaQueryListener) {
      window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', this.mediaQueryListener);
      this.mediaQueryListener = undefined;
    }
  }

  private applyTheme(resolvedTheme: ResolvedTheme) {
    const isDark = resolvedTheme === 'dark';

    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      this.resolvedDarkSubject.next(isDark);
      root.classList.toggle('dark', isDark);
      root.dataset['theme'] = isDark ? 'dark' : 'light';
      root.setAttribute('data-color-scheme', isDark ? 'dark' : 'light');
      root.style.colorScheme = isDark ? 'dark' : 'light';

      if (document.body) {
        document.body.dataset['theme'] = isDark ? 'dark' : 'light';
        document.body.style.colorScheme = isDark ? 'dark' : 'light';
      }
    }
  }
}
