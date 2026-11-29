import { Component, signal } from '@angular/core';

import { RouterOutlet } from '@angular/router';

import { Navbar }
  from '../../shared/components/navbar/navbar';

import { Sidebar }
  from '../../shared/components/sidebar/sidebar';

@Component({
  selector: 'app-app-layout',
  imports: [
    Navbar,
    Sidebar,
    RouterOutlet
  ],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css'
})
export class AppLayout {

  isSidebarOpen = signal(false);

  toggleSidebar(): void {

    this.isSidebarOpen.update(
      current => !current
    );

  }

  closeSidebar(): void {

    this.isSidebarOpen.set(false);

  }

}