import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from './product.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  kdvRate: number;
  kdvAmount: number;
  total: number;
}

const STORAGE_KEY = 'datapulse_cart';
const KDV_RATE = 0.18; // Türkiye KDV oranı %18

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private items: CartItem[] = [];
  private readonly items$ = new BehaviorSubject<CartItem[]>([]);

  constructor() {
    this.loadFromStorage();
  }

  getItems(): Observable<CartItem[]> {
    return this.items$.asObservable();
  }

  getSnapshot(): CartItem[] {
    return [...this.items];
  }

  getSummary(): CartSummary {
    const itemCount = this.items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = this.items.reduce(
      (sum, i) => sum + i.product.price * i.quantity,
      0
    );
    const kdvAmount = subtotal * KDV_RATE;
    const total = subtotal + kdvAmount;

    return {
      items: [...this.items],
      itemCount,
      subtotal: Math.round(subtotal * 100) / 100,
      kdvRate: KDV_RATE,
      kdvAmount: Math.round(kdvAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
    };
  }

  addToCart(product: Product, quantity = 1): void {
    const existing = this.items.find((i) => i.product.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({ product, quantity });
    }
    this.publish();
  }

  updateQuantity(productId: number, quantity: number): void {
    const item = this.items.find((i) => i.product.id === productId);
    if (!item) return;
    if (quantity <= 0) {
      this.remove(productId);
    } else {
      item.quantity = quantity;
      this.publish();
    }
  }

  remove(productId: number): void {
    this.items = this.items.filter((i) => i.product.id !== productId);
    this.publish();
  }

  clear(): void {
    this.items = [];
    this.publish();
  }

  checkout(): { success: boolean; orderId: string; message: string } {
    const summary = this.getSummary();
    if (summary.items.length === 0) {
      return { success: false, orderId: '', message: 'Sepetiniz boş.' };
    }

    // Simülasyon: Sipariş oluşturuldu
    const orderId = 'DP-' + Date.now().toString().slice(-8);
    this.clear();
    return {
      success: true,
      orderId,
      message: `Siparişiniz alındı! Sipariş numaranız: ${orderId}. Teşekkür ederiz.`,
    };
  }

  private publish(): void {
    this.items$.next([...this.items]);
    this.saveToStorage();
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Cart save failed', e);
    }
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: CartItem[] = JSON.parse(raw);
        this.items = parsed.filter((i) => i.product && i.product.id);
        this.items$.next([...this.items]);
      }
    } catch (e) {
      console.warn('Cart load failed', e);
    }
  }
}

