import { Component, HostListener, inject } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SidebarComponent } from '../sidebar/sidebar';
import { HeaderComponent } from '../header/header';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    SidebarComponent,
    HeaderComponent
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class LayoutComponent {
  // Bajo 1024 px el menú empieza oculto: con 260 px de menú el contenido queda demasiado angosto y se desborda.
  sidebarCollapsed = window.innerWidth < 1024;
  mobile = window.innerWidth < 1024;

  constructor() {
    inject(Router).events.pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => { if (this.mobile) this.closeSidebar(); });
  }

  @HostListener('window:resize')
  onResize() {
    const mobile = window.innerWidth < 1024;
    if (mobile !== this.mobile) this.sidebarCollapsed = mobile;
    this.mobile = mobile;
  }

  @HostListener('document:keydown.escape')
  closeSidebar() { this.sidebarCollapsed = true; }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}
