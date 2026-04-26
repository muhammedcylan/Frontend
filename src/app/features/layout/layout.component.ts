import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-layout',
  standalone: false,
  template: `
    <div class="flex h-screen bg-dark-bg text-gray-200 overflow-hidden">
      <!-- Sidebar -->
      <aside
        class="flex flex-col bg-dark-card border-r border-dark-border transition-all duration-300 ease-in-out"
        [class.w-64]="isSidebarOpen"
        [class.w-20]="!isSidebarOpen"
      >
        <!-- Logo Area -->
        <div class="flex items-center justify-between h-16 px-4 border-b border-dark-border">
          <div class="flex items-center gap-3 overflow-hidden">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center flex-shrink-0">
              <span class="text-white font-bold text-sm">DP</span>
            </div>
            <span
              class="font-bold text-lg text-white whitespace-nowrap transition-opacity duration-300"
              [class.opacity-0]="!isSidebarOpen"
              [class.w-0]="!isSidebarOpen"
            >DataPulse</span>
          </div>
          <button
            (click)="toggleSidebar()"
            class="p-1.5 rounded-lg hover:bg-dark-hover text-gray-400 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" *ngIf="isSidebarOpen"></polyline>
              <polyline points="9 18 15 12 9 6" *ngIf="!isSidebarOpen"></polyline>
            </svg>
          </button>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <a
            *ngFor="let item of menuItems"
            [routerLink]="item.route"
            routerLinkActive="bg-brand-primary/20 text-brand-primary border-r-2 border-brand-primary"
            class="flex items-center gap-3 px-3 py-3 rounded-xl text-gray-400 hover:bg-dark-hover hover:text-white transition-all duration-200 group"
            [class.justify-center]="!isSidebarOpen"
          >
            <i-lucide
              [name]="item.icon"
              class="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform"
            ></i-lucide>
            <span
              class="whitespace-nowrap text-sm font-medium transition-all duration-300"
              [class.opacity-0]="!isSidebarOpen"
              [class.w-0]="!isSidebarOpen"
              [class.hidden]="!isSidebarOpen"
            >{{ item.label }}</span>
          </a>
        </nav>

        <!-- User Profile -->
        <div class="p-4 border-t border-dark-border">
          <div class="flex items-center gap-3" [class.justify-center]="!isSidebarOpen">
            <div class="w-9 h-9 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center flex-shrink-0">
              <span class="text-white font-semibold text-sm">A</span>
            </div>
            <div
              class="overflow-hidden transition-all duration-300"
              [class.opacity-0]="!isSidebarOpen"
              [class.w-0]="!isSidebarOpen"
            >
              <p class="text-sm font-medium text-white whitespace-nowrap">Admin User</p>
              <p class="text-xs text-gray-500 whitespace-nowrap">admin@datapulse.ai</p>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Navbar -->
        <header class="h-16 bg-dark-card border-b border-dark-border flex items-center justify-between px-6">
          <div class="flex items-center gap-4">
            <h2 class="text-lg font-semibold text-white">{{ getPageTitle() }}</h2>
          </div>
          <div class="flex items-center gap-4">
            <button class="p-2 rounded-lg hover:bg-dark-hover text-gray-400 hover:text-white transition-colors relative">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
              </svg>
              <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button
              (click)="logout()"
              class="p-2 rounded-lg hover:bg-dark-hover text-gray-400 hover:text-red-400 transition-colors"
              title="Çıkış Yap"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" x2="9" y1="12" y2="12"/>
              </svg>
            </button>
            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
              <span class="text-white font-semibold text-sm">A</span>
            </div>
          </div>
        </header>

        <!-- Content -->
        <main class="flex-1 overflow-y-auto p-6 bg-dark-bg">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Floating Chatbot Widget -->
      <app-chatbot-widget></app-chatbot-widget>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
      }
    `,
  ],
})
export class LayoutComponent {
  isSidebarOpen = true;

  menuItems = [
    { label: 'Dashboard', icon: 'layout-dashboard', route: '/dashboard' },
    { label: 'Ürünler', icon: 'package', route: '/products' },
    { label: 'Sepet', icon: 'shopping-cart', route: '/cart' },
    { label: 'Siparişlerim', icon: 'bar-chart-2', route: '/orders' },
    { label: 'Ürün Analizi', icon: 'bar-chart-3', route: '/product-analysis' },
    { label: 'Kargo Takibi', icon: 'truck', route: '/shipping' },
    { label: 'AI Chat', icon: 'bot', route: '/chat' },
    { label: 'Profil', icon: 'user', route: '/profile' },
  ];

  constructor(private router: Router) {}

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('dashboard')) return 'Dashboard';
    if (url.includes('products')) return 'Ürünler';
    if (url.includes('cart')) return 'Alışveriş Sepeti';
    if (url.includes('orders')) return 'Siparişlerim';
    if (url.includes('product-analysis')) return 'Ürün Analizi';
    if (url.includes('shipping')) return 'Kargo Takibi';
    if (url.includes('chat')) return 'AI Chat';
    if (url.includes('profile')) return 'Profil Yönetimi';
    return 'Dashboard';
  }

  logout(): void {
    // AuthService logout will be injected via constructor if available
    // For now, clear storage and navigate
    localStorage.removeItem('datapulse_user');
    window.location.href = '/login';
  }
}

