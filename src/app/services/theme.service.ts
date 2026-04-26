import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private isDark = false;

  constructor() {
    // Daha önce seçilen bir tema varsa onu yükle
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      this.enableDark();
    }
  }

  toggleTheme() {
    this.isDark ? this.enableLight() : this.enableDark();
  }

  private enableDark() {
    this.isDark = true;
    document.body.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark');
  }

  private enableLight() {
    this.isDark = false;
    document.body.classList.remove('dark-mode');
    localStorage.setItem('theme', 'light');
  }

  get currentMode() {
    return this.isDark;
  }
}
