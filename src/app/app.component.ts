import { ChangeDetectorRef, Component } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent {
  showSplash = true;

  constructor(private cdr: ChangeDetectorRef) {
    const darkMode = localStorage.getItem('simobile-dark-mode') === 'true';
    document.body.classList.toggle('dark', darkMode);

    defineCustomElements(window);

    setTimeout(() => {
      this.showSplash = false;
      this.cdr.markForCheck();
    }, 1500);
  }
}