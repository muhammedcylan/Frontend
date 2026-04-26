import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: false,
  template: `
    <div class="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div class="w-full max-w-md bg-dark-card border border-dark-border rounded-2xl p-8 shadow-2xl">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center mb-4">
            <span class="text-white font-bold text-2xl">DP</span>
          </div>
          <h1 class="text-2xl font-bold text-white">DataPulse AI</h1>
          <p class="text-gray-400 mt-2">Yeni hesap oluşturun</p>
        </div>

        <!-- Form -->
        <form (ngSubmit)="register()" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Kullanıcı Adı</label>
            <input
              type="text"
              [(ngModel)]="username"
              name="username"
              required
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
              placeholder="Kullanıcı adınızı girin"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">E-posta</label>
            <input
              type="email"
              [(ngModel)]="email"
              name="email"
              required
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
              placeholder="ornek@email.com"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Şifre</label>
            <input
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
              placeholder="Şifrenizi girin"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Hesap Tipi</label>
            <select
              [(ngModel)]="role"
              name="role"
              required
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
            >
              <option value="INDIVIDUAL">Bireysel Kullanıcı</option>
              <option value="CORPORATE">Kurumsal Kullanıcı</option>
            </select>
          </div>

          <div *ngIf="error" class="p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
            <p class="text-red-400 text-sm text-center">{{ error }}</p>
          </div>

          <div *ngIf="success" class="p-3 bg-green-500/10 border border-green-500/30 rounded-xl">
            <p class="text-green-400 text-sm text-center">{{ success }}</p>
          </div>

          <button
            type="submit"
            [disabled]="isLoading"
            class="w-full py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold rounded-xl hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-dark-card transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <span *ngIf="isLoading" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            {{ isLoading ? 'Kaydediliyor...' : 'Kayıt Ol' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-gray-500 text-sm">
            Zaten hesabınız var mı?
            <a routerLink="/login" class="text-brand-primary hover:text-brand-secondary transition-colors font-medium">Giriş Yap</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [``]
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';
  role = 'INDIVIDUAL';
  error = '';
  success = '';
  isLoading = false;

  constructor(private http: HttpClient, private router: Router) {}

  register(): void {
    if (!this.username || !this.email || !this.password) {
      this.error = 'Tüm alanları doldurunuz.';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.success = '';

    this.http.post('http://localhost:8080/api/auth/register', {
      username: this.username,
      email: this.email,
      password: this.password,
      role: this.role,
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.success = 'Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.error?.message || 'Kayıt başarısız. Lütfen tekrar deneyin.';
      },
    });
  }
}

