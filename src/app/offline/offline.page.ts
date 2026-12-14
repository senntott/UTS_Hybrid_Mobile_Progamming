import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false
})
export class OfflinePage {
  constructor(private router: Router) {}

  coba(): void {
    this.router.navigate(['/tabs/tab1']);
  }
}