import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService, CartItem, CartSummary } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-5xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Alışveriş Sepeti</h1>
          <p class="text-gray-400 mt-1">Ürünlerinizi inceleyin ve satın alın</p>
        </div>
        <a
          routerLink="/products"
          class="inline-flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-border text-gray-300 hover:text-white hover:border-brand-primary rounded-xl transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Alışverişe Devam Et
        </a>
      </div>

      <div *ngIf="items.length === 0" class="text-center py-20">
        <div class="w-20 h-20 mx-auto rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        </div>
        <h3 class="text-white font-semibold text-lg mb-2">Sepetiniz Boş</h3>
        <p class="text-gray-400 mb-6">Henüz sepetinize ürün eklemediniz.</p>
        <a
          routerLink="/products"
          class="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>
          Ürünleri Keşfet
        </a>
      </div>

      <div *ngIf="items.length > 0" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Cart Items -->
        <div class="lg:col-span-2 space-y-4">
          <div
            *ngFor="let item of items"
            class="flex gap-4 bg-dark-card border border-dark-border rounded-2xl p-4 hover:border-brand-primary/30 transition-colors"
          >
            <!-- Product Image -->
            <div class="w-24 h-24 rounded-xl bg-gradient-to-br from-dark-bg to-dark-card flex items-center justify-center flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>
            </div>

            <!-- Product Details -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-white font-semibold truncate" [title]="item.product.name">{{ item.product.name }}</h3>
                  <p class="text-gray-500 text-sm">{{ item.product.category }}</p>
                </div>
                <button
                  (click)="removeItem(item.product.id)"
                  class="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                  title="Kaldır"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </div>

              <div class="flex items-center justify-between mt-3">
                <!-- Quantity Controls -->
                <div class="flex items-center gap-2">
                  <button
                    (click)="updateQty(item.product.id, item.quantity - 1)"
                    class="w-8 h-8 rounded-lg bg-dark-bg border border-dark-border text-gray-300 hover:text-white hover:border-brand-primary transition-colors flex items-center justify-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>
                  </button>
                  <span class="w-10 text-center text-white font-medium text-sm">{{ item.quantity }}</span>
                  <button
                    (click)="updateQty(item.product.id, item.quantity + 1)"
                    [disabled]="item.quantity >= item.product.stockQuantity"
                    class="w-8 h-8 rounded-lg bg-dark-bg border border-dark-border text-gray-300 hover:text-white hover:border-brand-primary transition-colors flex items-center justify-center disabled:opacity-30"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                  </button>
                </div>

                <!-- Price -->
                <div class="text-right">
                  <p class="text-lg font-bold text-brand-primary">{{ item.product.price * item.quantity | currency:'TRY ':'symbol-narrow':'1.2-2' }}</p>
                  <p class="text-xs text-gray-500">{{ item.product.price | currency:'TRY ':'symbol-narrow':'1.2-2' }} / adet</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Clear Cart -->
          <button
            (click)="clearCart()"
            class="w-full py-3 bg-dark-card border border-dark-border text-gray-400 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 rounded-xl transition-all text-sm font-medium"
          >
            Sepeti Temizle
          </button>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-dark-card border border-dark-border rounded-2xl p-6 sticky top-6">
            <h3 class="text-white font-semibold text-lg mb-4">Sipariş Özeti</h3>

            <div class="space-y-3 text-sm">
              <div class="flex justify-between text-gray-300">
                <span>Ara Toplam ({{ summary.itemCount }} ürün)</span>
                <span>{{ summary.subtotal | currency:'TRY ':'symbol-narrow':'1.2-2' }}</span>
              </div>
              <div class="flex justify-between text-gray-300">
                <span>KDV (%{{ summary.kdvRate * 100 }})</span>
                <span>{{ summary.kdvAmount | currency:'TRY ':'symbol-narrow':'1.2-2' }}</span>
              </div>
              <div class="border-t border-dark-border pt-3 flex justify-between text-white font-bold text-lg">
                <span>Toplam</span>
                <span class="text-brand-primary">{{ summary.total | currency:'TRY ':'symbol-narrow':'1.2-2' }}</span>
              </div>
            </div>

            <!-- KDV Info -->
            <div class="mt-4 p-3 bg-brand-primary/5 border border-brand-primary/20 rounded-xl">
              <p class="text-xs text-gray-400">
                <span class="text-brand-primary font-semibold">KDV Dahil:</span>
                Fiyatlarımıza %18 KDV dahildir. Gösterilen toplam tutar KDV dahil fiyattır.
              </p>
            </div>

            <!-- Checkout Button -->
            <button
              (click)="checkout()"
              [disabled]="checkingOut"
              class="w-full mt-6 py-3.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              <span *ngIf="checkingOut" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <svg *ngIf="!checkingOut" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              {{ checkingOut ? 'İşleniyor...' : 'Satın Al' }}
            </button>

            <!-- Trust Badges -->
            <div class="mt-4 flex items-center justify-center gap-4 text-gray-500">
              <div class="flex items-center gap-1 text-xs">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Güvenli Ödeme
              </div>
              <div class="flex items-center gap-1 text-xs">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>
                Hızlı Teslimat
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Checkout Success Modal -->
      <div
        *ngIf="checkoutResult"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        (click)="checkoutResult = null"
      >
        <div
          class="bg-dark-card border border-dark-border rounded-2xl p-8 max-w-md w-full mx-4 text-center animate-slide-up"
          (click)="$event.stopPropagation()"
        >
          <div class="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-400"><path d="M20 6 9 17l-5-5"/></svg>
          </div>
          <h3 class="text-white text-xl font-bold mb-2">Siparişiniz Alındı!</h3>
          <p class="text-gray-300 mb-2">{{ checkoutResult.message }}</p>
          <p class="text-sm text-gray-500 mb-6">Sipariş numaranızı kaydetmeyi unutmayın.</p>
          <button
            (click)="checkoutResult = null"
            class="w-full py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes slide-up {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .animate-slide-up {
      animation: slide-up 0.3s ease-out;
    }
  `],
})
export class CartComponent implements OnInit, OnDestroy {
  items: CartItem[] = [];
  summary: CartSummary = {
    items: [],
    itemCount: 0,
    subtotal: 0,
    kdvRate: 0.18,
    kdvAmount: 0,
    total: 0,
  };
  checkingOut = false;
  checkoutResult: { success: boolean; orderId: string; message: string } | null = null;

  private sub = new Subscription();

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.sub.add(
      this.cartService.getItems().subscribe((items) => {
        this.items = items;
        this.summary = this.cartService.getSummary();
      }),
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  updateQty(productId: number, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: number): void {
    this.cartService.remove(productId);
  }

  clearCart(): void {
    if (confirm('Sepetinizi temizlemek istediğinize emin misiniz?')) {
      this.cartService.clear();
    }
  }

  checkout(): void {
    this.checkingOut = true;
    // Simulate network delay
    setTimeout(() => {
      this.checkoutResult = this.cartService.checkout();
      this.checkingOut = false;
    }, 1500);
  }
}

