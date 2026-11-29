import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {

  private authService = inject(AuthService);

  private router = inject(Router);

  user = this.authService.user;

  onLogout(): void {
    this.authService.logout();

    this.router.navigate(['/login'], {
      replaceUrl: true
    });
  }

}