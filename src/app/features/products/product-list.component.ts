import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProductService, Product } from '../../core/services/product.service';
import { CartService, CartItem } from '../../core/services/cart.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Ürünler</h1>
          <p class="text-gray-400 mt-1">Spring Boot backend'den alınan tüm ürünler</p>
        </div>
        <a
          routerLink="/cart"
          class="relative inline-flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
          Sepete Git
          <span
            *ngIf="cartCount > 0"
            class="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse"
          >{{ cartCount }}</span>
        </a>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap gap-3">
        <button
          *ngFor="let cat of categories"
          (click)="selectCategory(cat)"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          [class.bg-brand-primary]="selectedCategory === cat"
          [class.text-white]="selectedCategory === cat"
          [class.bg-dark-card]="selectedCategory !== cat"
          [class.text-gray-300]="selectedCategory !== cat"
          [class.border]="selectedCategory !== cat"
          [class.border-dark-border]="selectedCategory !== cat"
        >
          {{ cat === 'ALL' ? 'Tümü' : cat }}
        </button>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div *ngFor="let _ of [1,2,3,4,5,6,7,8]" class="bg-dark-card border border-dark-border rounded-2xl p-4 animate-pulse">
          <div class="h-40 bg-dark-bg rounded-xl mb-4"></div>
          <div class="h-4 bg-dark-bg rounded w-3/4 mb-2"></div>
          <div class="h-4 bg-dark-bg rounded w-1/2 mb-4"></div>
          <div class="h-10 bg-dark-bg rounded-xl"></div>
        </div>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-center">
        <p>{{ error }}</p>
        <button (click)="loadProducts()" class="mt-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors">Tekrar Dene</button>
      </div>

      <!-- Products Grid -->
      <div *ngIf="!loading && !error" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div
          *ngFor="let product of filteredProducts; let i = index"
          class="group bg-dark-card border border-dark-border rounded-2xl overflow-hidden hover:border-brand-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-brand-primary/5"
          [id]="'product-card-' + product.id"
        >
          <!-- Product Image Placeholder -->
          <div class="relative h-48 bg-gradient-to-br from-dark-bg to-dark-card flex items-center justify-center overflow-hidden">
            <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-brand-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-brand-primary"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
            </div>
            <span
              *ngIf="product.stockQuantity <= 5"
              class="absolute top-3 left-3 px-2 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded-lg border border-red-500/30"
            >Son {{ product.stockQuantity }} Ürün</span>
            <span class="absolute top-3 right-3 px-2 py-1 bg-dark-bg/80 text-gray-400 text-xs rounded-lg border border-dark-border">{{ product.category }}</span>
          </div>

          <!-- Product Info -->
          <div class="p-4 space-y-3">
            <div>
              <h3 class="text-white font-semibold text-sm truncate" [title]="product.name">{{ product.name }}</h3>
              <p class="text-gray-500 text-xs mt-1 line-clamp-2">{{ product.description || 'Açıklama bulunmuyor' }}</p>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <span class="text-xl font-bold text-brand-primary">{{ product.price | currency:'TRY ':'symbol-narrow':'1.2-2' }}</span>
                <span class="text-gray-500 text-xs ml-1">+ KDV</span>
              </div>
              <span class="text-xs text-gray-500">Stok: {{ product.stockQuantity }}</span>
            </div>

            <button
              (click)="addToCart($event, product)"
              [disabled]="product.stockQuantity === 0"
              class="w-full py-2.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-sm font-medium rounded-xl hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
              {{ product.stockQuantity === 0 ? 'Tükendi' : 'Sepete Ekle' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && !error && filteredProducts.length === 0" class="text-center py-16">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>
        </div>
        <p class="text-gray-400">Bu kategoride ürün bulunamadı.</p>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fly-to-cart {
      0% {
        transform: scale(1) translate(0, 0);
        opacity: 1;
      }
      100% {
        transform: scale(0.2) translate(var(--tx), var(--ty));
        opacity: 0;
      }
    }
    .fly-item {
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea, #f5576c);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 12px;
      animation: fly-to-cart 0.8s ease-in forwards;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
  `],
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = ['ALL'];
  selectedCategory = 'ALL';
  loading = false;
  error = '';
  cartCount = 0;

  private sub = new Subscription();

  constructor(
    private productService: ProductService,
    private cartService: CartService,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.sub.add(
      this.cartService.getItems().subscribe((items) => {
        this.cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
      }),
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';
    this.productService.getAllProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.filteredProducts = data;
        // Extract unique categories
        const cats = new Set(data.map((p) => p.category));
        this.categories = ['ALL', ...Array.from(cats)];
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Ürünler yüklenirken bir hata oluştu. Lütfen backend servisinin (Spring Boot) çalıştığından emin olun.';
        this.loading = false;
        console.error(err);
      },
    });
  }

  selectCategory(cat: string): void {
    this.selectedCategory = cat;
    if (cat === 'ALL') {
      this.filteredProducts = this.products;
    } else {
      this.filteredProducts = this.products.filter((p) => p.category === cat);
    }
  }

  addToCart(event: MouseEvent, product: Product): void {
    // 1. Add to cart immediately
    this.cartService.addToCart(product, 1);

    // 2. Flying animation
    const btn = event.target as HTMLElement;
    const card = document.getElementById('product-card-' + product.id);
    const cartBtn = document.querySelector('a[routerLink="/cart"]') as HTMLElement;

    if (!card || !cartBtn) return;

    const cardRect = card.getBoundingClientRect();
    const cartRect = cartBtn.getBoundingClientRect();

    const flyItem = document.createElement('div');
    flyItem.classList.add('fly-item');
    flyItem.textContent = '+';

    // Start position (center of card)
    const startX = cardRect.left + cardRect.width / 2 - 25;
    const startY = cardRect.top + cardRect.height / 2 - 25;

    // Target delta
    const tx = cartRect.left + cartRect.width / 2 - startX - 25;
    const ty = cartRect.top + cartRect.height / 2 - startY - 25;

    flyItem.style.left = startX + 'px';
    flyItem.style.top = startY + 'px';
    flyItem.style.setProperty('--tx', tx + 'px');
    flyItem.style.setProperty('--ty', ty + 'px');

    document.body.appendChild(flyItem);

    // Shake the cart button
    cartBtn.classList.add('animate-bounce');
    setTimeout(() => cartBtn.classList.remove('animate-bounce'), 600);

    // Cleanup
    setTimeout(() => flyItem.remove(), 900);
  }
}

