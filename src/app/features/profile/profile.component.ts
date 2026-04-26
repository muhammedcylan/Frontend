import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, AuthenticatedUser } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-3xl mx-auto space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-white">Profil Yönetimi</h1>
        <p class="text-gray-400 mt-1">Hesap bilgilerinizi görüntüleyin ve düzenleyin</p>
      </div>

      <!-- Profile Card -->
      <div class="bg-dark-card border border-dark-border rounded-2xl p-6">
        <div class="flex items-center gap-4 mb-6">
          <div class="w-20 h-20 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
            <span class="text-white font-bold text-2xl">{{ getInitials() }}</span>
          </div>
          <div>
            <h2 class="text-xl font-bold text-white">{{ user?.firstName }} {{ user?.lastName }}</h2>
            <p class="text-gray-400">{{ user?.email }}</p>
            <span
              class="inline-block mt-2 px-2.5 py-1 rounded-lg text-xs font-medium"
              [class.bg-purple-500/10]="user?.role === 'ADMIN'"
              [class.text-purple-400]="user?.role === 'ADMIN'"
              [class.bg-blue-500/10]="user?.role === 'CORPORATE'"
              [class.text-blue-400]="user?.role === 'CORPORATE'"
              [class.bg-green-500/10]="user?.role === 'INDIVIDUAL'"
              [class.text-green-400]="user?.role === 'INDIVIDUAL'"
            >
              {{ getRoleLabel() }}
            </span>
          </div>
        </div>

        <form (ngSubmit)="saveProfile()" class="space-y-5">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Ad</label>
              <input
                type="text"
                [(ngModel)]="firstName"
                name="firstName"
                class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="Adınız"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Soyad</label>
              <input
                type="text"
                [(ngModel)]="lastName"
                name="lastName"
                class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="Soyadınız"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">E-posta</label>
            <input
              type="email"
              [(ngModel)]="email"
              name="email"
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
              placeholder="ornek@email.com"
            />
          </div>

          <div *ngIf="message" class="p-3 bg-green-500/10 border border-green-500/30 rounded-xl">
            <p class="text-green-400 text-sm text-center">{{ message }}</p>
          </div>

          <div class="flex gap-3">
            <button
              type="submit"
              class="px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
            >
              Kaydet
            </button>
            <button
              type="button"
              (click)="resetForm()"
              class="px-6 py-3 bg-dark-bg border border-dark-border text-gray-300 hover:text-white rounded-xl transition-colors"
            >
              Sıfırla
            </button>
          </div>
        </form>
      </div>

      <!-- Password Change -->
      <div class="bg-dark-card border border-dark-border rounded-2xl p-6">
        <h3 class="text-white font-semibold text-lg mb-4">Şifre Değiştir</h3>
        <form (ngSubmit)="changePassword()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Mevcut Şifre</label>
            <input
              type="password"
              [(ngModel)]="currentPassword"
              name="currentPassword"
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
              placeholder="Mevcut şifreniz"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Yeni Şifre</label>
            <input
              type="password"
              [(ngModel)]="newPassword"
              name="newPassword"
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
              placeholder="Yeni şifreniz"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Yeni Şifre (Tekrar)</label>
            <input
              type="password"
              [(ngModel)]="confirmPassword"
              name="confirmPassword"
              class="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
              placeholder="Yeni şifrenizi tekrar girin"
            />
          </div>
          <div *ngIf="passwordError" class="p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
            <p class="text-red-400 text-sm">{{ passwordError }}</p>
          </div>
          <button
            type="submit"
            class="px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            Şifreyi Güncelle
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [``]
})
export class ProfileComponent implements OnInit {
  user: AuthenticatedUser | null = null;
  firstName = '';
  lastName = '';
  email = '';
  message = '';

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordError = '';

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user) => {
      this.user = user;
      this.resetForm();
    });
  }

  resetForm(): void {
    this.firstName = this.user?.firstName || '';
    this.lastName = this.user?.lastName || '';
    this.email = this.user?.email || '';
    this.message = '';
    this.passwordError = '';
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }

  getInitials(): string {
    const f = this.user?.firstName?.[0] || '';
    const l = this.user?.lastName?.[0] || '';
    return (f + l) || 'U';
  }

  getRoleLabel(): string {
    const map: Record<string, string> = {
      ADMIN: 'Yönetici',
      CORPORATE: 'Kurumsal',
      INDIVIDUAL: 'Bireysel',
    };
    return map[this.user?.role || ''] || this.user?.role || '';
  }

  saveProfile(): void {
    // TODO: Backend'e güncelleme isteği at
    this.message = 'Profil bilgileriniz güncellendi.';
    setTimeout(() => (this.message = ''), 3000);
  }

  changePassword(): void {
    this.passwordError = '';
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.passwordError = 'Tüm alanları doldurunuz.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = 'Yeni şifreler eşleşmiyor.';
      return;
    }
    if (this.newPassword.length < 6) {
      this.passwordError = 'Şifre en az 6 karakter olmalıdır.';
      return;
    }
    // TODO: Backend'e şifre değiştirme isteği at
    this.passwordError = '';
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.message = 'Şifreniz başarıyla güncellendi.';
    setTimeout(() => (this.message = ''), 3000);
  }
}

