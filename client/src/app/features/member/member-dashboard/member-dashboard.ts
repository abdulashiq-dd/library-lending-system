
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-member-dashboard',
  imports: [],
  templateUrl: './member-dashboard.html',
  styleUrl: './member-dashboard.css'
})
export class MemberDashboard {

  private authService = inject(AuthService);

  private router = inject(Router);

  user = this.authService.user;

  title: string = 'Member Dashboard';

  onLogout(): void {

    this.authService.logout();

    this.router.navigate(['/login'], {
      replaceUrl: true
    });

  }

}
