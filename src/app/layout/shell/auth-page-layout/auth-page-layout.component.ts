import { Component } from '@angular/core';
import { activeLocale, LANGUAGES, selectLocale } from '../../../core/i18n/locale';
import { RouterModule } from '@angular/router';
import { AppearancePickerComponent } from '../../../shared/components/common/appearance-picker/appearance-picker.component';

@Component({
  selector: 'app-auth-page-layout',
  imports: [
    RouterModule,
    AppearancePickerComponent
  ],
  templateUrl: './auth-page-layout.component.html',
  styles: ``
})
export class AuthPageLayoutComponent {
  protected readonly languages = LANGUAGES;
  protected readonly currentLocale = activeLocale();
  protected readonly selectLocale = selectLocale;
}
