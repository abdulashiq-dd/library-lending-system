import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-librarian-dashboard',
  imports: [],
  templateUrl: './librarian-dashboard.html',
  styleUrl: './librarian-dashboard.css'
})
export class LibrarianDashboard {

  private authService = inject(AuthService);

  private router = inject(Router);

  user = this.authService.user;

  title: string = 'Librarian Dashboard';

  onLogout(): void {

    this.authService.logout();

    this.router.navigate(['/login'], {
      replaceUrl: true
    });

  }

}