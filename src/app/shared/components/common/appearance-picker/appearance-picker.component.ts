import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BrandTheme, Theme, ThemeService } from '../../../../core/services/theme.service';
import { ClickOutsideDirective } from '../../../directive/click-outside.directive';

@Component({
  selector: 'app-appearance-picker',
  standalone: true,
  imports: [ClickOutsideDirective],
  templateUrl: './appearance-picker.component.html',
})
export class AppearancePickerComponent {
  protected isOpen = false;
  protected readonly theme = inject(ThemeService);
  protected readonly mode = toSignal(this.theme.theme$, { requireSync: true });
  protected readonly palettes: ReadonlyArray<{ id: BrandTheme; label: string; swatch: string }> = [
    { id: 'forest', label: $localize`:@@appearance-forest:Institutional green`, swatch: 'appearance-swatch-forest' },
    { id: 'ocean', label: $localize`:@@appearance-ocean:Technology blue`, swatch: 'appearance-swatch-ocean' },
    { id: 'sunrise', label: $localize`:@@appearance-sunrise:Accent orange`, swatch: 'appearance-swatch-sunrise' },
  ];
  protected readonly modes: ReadonlyArray<{ id: Theme; label: string }> = [
    { id: 'light', label: $localize`:@@appearance-light:Light` },
    { id: 'dark', label: $localize`:@@appearance-dark:Dark` },
    { id: 'auto', label: $localize`:@@appearance-system:System` },
  ];

  protected close(picker: HTMLDetailsElement, trigger: HTMLElement, event: Event) {
    if (!picker.open) return;
    event.preventDefault();
    picker.open = false;
    trigger.focus();
  }
}
