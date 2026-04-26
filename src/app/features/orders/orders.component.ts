import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Order {
  id: string;
  date: string;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  items: { name: string; quantity: number; price: number }[];
  total: number;
  paymentMethod: string;
}

const MOCK_ORDERS: Order[] = [
  {
    id: 'DP-78432',
    date: '2026-04-20T10:30:00',
    status: 'DELIVERED',
    items: [
      { name: 'Kablosuz Kulaklık Pro', quantity: 1, price: 1299.99 },
      { name: 'USB-C Şarj Aleti', quantity: 2, price: 149.99 },
    ],
    total: 1599.97,
    paymentMethod: 'Kredi Kartı',
  },
  {
    id: 'DP-78415',
    date: '2026-04-15T14:20:00',
    status: 'SHIPPED',
    items: [
      { name: 'Akıllı Saat Series 5', quantity: 1, price: 2499.99 },
    ],
    total: 2499.99,
    paymentMethod: 'Havale/EFT',
  },
  {
    id: 'DP-78398',
    date: '2026-04-10T09:15:00',
    status: 'DELIVERED',
    items: [
      { name: 'Laptop Standı Alüminyum', quantity: 1, price: 349.99 },
      { name: 'Mekanik Klavye RGB', quantity: 1, price: 899.99 },
      { name: 'Mouse Pad XXL', quantity: 1, price: 79.99 },
    ],
    total: 1329.97,
    paymentMethod: 'Kapıda Ödeme',
  },
  {
    id: 'DP-78350',
    date: '2026-04-05T16:45:00',
    status: 'CANCELLED',
    items: [
      { name: 'Bluetooth Hoparlör', quantity: 1, price: 599.99 },
    ],
    total: 599.99,
    paymentMethod: 'Kredi Kartı',
  },
  {
    id: 'DP-78321',
    date: '2026-03-28T11:00:00',
    status: 'DELIVERED',
    items: [
      { name: 'Gaming Mouse', quantity: 1, price: 449.99 },
      { name: 'Mouse Pad XXL', quantity: 1, price: 79.99 },
    ],
    total: 529.98,
    paymentMethod: 'Cüzdan',
  },
];

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Sipariş Geçmişi</h1>
          <p class="text-gray-400 mt-1">Tüm siparişlerinizi görüntüleyin ve takip edin</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Toplam Sipariş</p>
          <p class="text-2xl font-bold text-white mt-1">{{ orders.length }}</p>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Tamamlanan</p>
          <p class="text-2xl font-bold text-green-400 mt-1">{{ completedCount }}</p>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Devam Eden</p>
          <p class="text-2xl font-bold text-blue-400 mt-1">{{ inProgressCount }}</p>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Toplam Harcama</p>
          <p class="text-2xl font-bold text-brand-primary mt-1">{{ totalSpent | currency:'TRY ':'symbol-narrow':'1.2-2' }}</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap gap-3">
        <button
          *ngFor="let filter of filters"
          (click)="selectedFilter = filter.value"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          [class.bg-brand-primary]="selectedFilter === filter.value"
          [class.text-white]="selectedFilter === filter.value"
          [class.bg-dark-card]="selectedFilter !== filter.value"
          [class.text-gray-300]="selectedFilter !== filter.value"
          [class.border]="selectedFilter !== filter.value"
          [class.border-dark-border]="selectedFilter !== filter.value"
        >
          {{ filter.label }}
        </button>
      </div>

      <!-- Orders List -->
      <div class="space-y-4">
        <div
          *ngFor="let order of filteredOrders"
          class="bg-dark-card border border-dark-border rounded-2xl p-5 hover:border-brand-primary/30 transition-colors"
        >
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <div class="flex items-center gap-3 mb-1">
                <span class="text-white font-semibold">{{ order.id }}</span>
                <span
                  class="px-2.5 py-1 rounded-lg text-xs font-medium"
                  [class.bg-green-500/10]="order.status === 'DELIVERED'"
                  [class.text-green-400]="order.status === 'DELIVERED'"
                  [class.bg-blue-500/10]="order.status === 'SHIPPED' || order.status === 'CONFIRMED'"
                  [class.text-blue-400]="order.status === 'SHIPPED' || order.status === 'CONFIRMED'"
                  [class.bg-amber-500/10]="order.status === 'PENDING'"
                  [class.text-amber-400]="order.status === 'PENDING'"
                  [class.bg-red-500/10]="order.status === 'CANCELLED'"
                  [class.text-red-400]="order.status === 'CANCELLED'"
                >
                  {{ getStatusLabel(order.status) }}
                </span>
              </div>
              <p class="text-gray-400 text-sm">{{ order.date | date:'dd MMM yyyy, HH:mm' }}</p>
            </div>
            <div class="text-right">
              <p class="text-xl font-bold text-brand-primary">{{ order.total | currency:'TRY ':'symbol-narrow':'1.2-2' }}</p>
              <p class="text-gray-500 text-xs">{{ order.paymentMethod }}</p>
            </div>
          </div>

          <!-- Items -->
          <div class="border-t border-dark-border pt-4 space-y-2">
            <div *ngFor="let item of order.items" class="flex justify-between text-sm">
              <span class="text-gray-300">{{ item.name }} <span class="text-gray-500">x{{ item.quantity }}</span></span>
              <span class="text-gray-400">{{ item.price * item.quantity | currency:'TRY ':'symbol-narrow':'1.2-2' }}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 mt-4 pt-4 border-t border-dark-border">
            <button class="px-4 py-2 bg-dark-bg border border-dark-border text-gray-300 hover:text-white rounded-lg text-sm transition-colors">
              Sipariş Detayları
            </button>
            <button
              *ngIf="order.status === 'DELIVERED'"
              class="px-4 py-2 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 rounded-lg text-sm transition-colors"
            >
              Değerlendirme Yap
            </button>
            <button
              *ngIf="order.status === 'PENDING'"
              class="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg text-sm transition-colors"
            >
              İptal Et
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredOrders.length === 0" class="text-center py-16">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        </div>
        <p class="text-gray-400">Bu filtreye uygun sipariş bulunamadı.</p>
      </div>
    </div>
  `,
  styles: [``]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  selectedFilter = 'ALL';

  filters = [
    { label: 'Tümü', value: 'ALL' },
    { label: 'Devam Eden', value: 'IN_PROGRESS' },
    { label: 'Tamamlanan', value: 'DELIVERED' },
    { label: 'İptal Edilen', value: 'CANCELLED' },
  ];

  ngOnInit(): void {
    this.orders = MOCK_ORDERS;
  }

  get filteredOrders(): Order[] {
    if (this.selectedFilter === 'ALL') return this.orders;
    if (this.selectedFilter === 'IN_PROGRESS') {
      return this.orders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED' || o.status === 'SHIPPED');
    }
    return this.orders.filter(o => o.status === this.selectedFilter);
  }

  get completedCount(): number {
    return this.orders.filter(o => o.status === 'DELIVERED').length;
  }

  get inProgressCount(): number {
    return this.orders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED' || o.status === 'SHIPPED').length;
  }

  get totalSpent(): number {
    return this.orders
      .filter(o => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.total, 0);
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'Beklemede',
      CONFIRMED: 'Onaylandı',
      SHIPPED: 'Kargoya Verildi',
      DELIVERED: 'Teslim Edildi',
      CANCELLED: 'İptal Edildi',
    };
    return map[status] || status;
  }
}

