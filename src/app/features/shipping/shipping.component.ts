import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Shipment {
  id: string;
  orderId: string;
  trackingNumber: string;
  carrier: string;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'IN_TRANSIT' | 'DELIVERED' | 'RETURNED';
  origin: string;
  destination: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  customerCareCalls: number;
  customerRating: number;
  productImportance: string;
}

const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: 'SH-001',
    orderId: 'DP-12345',
    trackingNumber: 'TRK-9876543210',
    carrier: 'Aras Kargo',
    status: 'IN_TRANSIT',
    origin: 'İstanbul',
    destination: 'Ankara',
    estimatedDelivery: '2026-04-28',
    customerCareCalls: 1,
    customerRating: 4,
    productImportance: 'high',
  },
  {
    id: 'SH-002',
    orderId: 'DP-12346',
    trackingNumber: 'TRK-8765432109',
    carrier: 'Yurtiçi Kargo',
    status: 'DELIVERED',
    origin: 'İzmir',
    destination: 'Bursa',
    estimatedDelivery: '2026-04-20',
    actualDelivery: '2026-04-19',
    customerCareCalls: 0,
    customerRating: 5,
    productImportance: 'medium',
  },
  {
    id: 'SH-003',
    orderId: 'DP-12347',
    trackingNumber: 'TRK-7654321098',
    carrier: 'MNG Kargo',
    status: 'PROCESSING',
    origin: 'Antalya',
    destination: 'Adana',
    estimatedDelivery: '2026-05-01',
    customerCareCalls: 2,
    customerRating: 3,
    productImportance: 'low',
  },
  {
    id: 'SH-004',
    orderId: 'DP-12348',
    trackingNumber: 'TRK-6543210987',
    carrier: 'PTT Kargo',
    status: 'SHIPPED',
    origin: 'İstanbul',
    destination: 'Trabzon',
    estimatedDelivery: '2026-04-30',
    customerCareCalls: 0,
    customerRating: 4,
    productImportance: 'medium',
  },
];

@Component({
  selector: 'app-shipping',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Kargo Takibi</h1>
          <p class="text-gray-400 mt-1">Siparişlerinizin kargo durumunu takip edin</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Toplam Kargo</p>
          <p class="text-2xl font-bold text-white mt-1">{{ shipments.length }}</p>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Yolda</p>
          <p class="text-2xl font-bold text-blue-400 mt-1">{{ inTransitCount }}</p>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Teslim Edildi</p>
          <p class="text-2xl font-bold text-green-400 mt-1">{{ deliveredCount }}</p>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-4">
          <p class="text-gray-400 text-sm">Beklemede</p>
          <p class="text-2xl font-bold text-amber-400 mt-1">{{ pendingCount }}</p>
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

      <!-- Shipments List -->
      <div class="space-y-4">
        <div
          *ngFor="let shipment of filteredShipments"
          class="bg-dark-card border border-dark-border rounded-2xl p-5 hover:border-brand-primary/30 transition-colors"
        >
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-2">
                <span class="text-white font-semibold">{{ shipment.orderId }}</span>
                <span
                  class="px-2.5 py-1 rounded-lg text-xs font-medium"
                  [class.bg-amber-500/10]="shipment.status === 'PENDING' || shipment.status === 'PROCESSING'"
                  [class.text-amber-400]="shipment.status === 'PENDING' || shipment.status === 'PROCESSING'"
                  [class.bg-blue-500/10]="shipment.status === 'SHIPPED' || shipment.status === 'IN_TRANSIT'"
                  [class.text-blue-400]="shipment.status === 'SHIPPED' || shipment.status === 'IN_TRANSIT'"
                  [class.bg-green-500/10]="shipment.status === 'DELIVERED'"
                  [class.text-green-400]="shipment.status === 'DELIVERED'"
                  [class.bg-red-500/10]="shipment.status === 'RETURNED'"
                  [class.text-red-400]="shipment.status === 'RETURNED'"
                >
                  {{ getStatusLabel(shipment.status) }}
                </span>
              </div>
              <p class="text-gray-400 text-sm">Takip No: <span class="text-gray-300 font-mono">{{ shipment.trackingNumber }}</span></p>
              <p class="text-gray-400 text-sm mt-1">{{ shipment.carrier }} · {{ shipment.origin }} → {{ shipment.destination }}</p>
            </div>

            <div class="flex flex-col items-end gap-1">
              <p class="text-gray-400 text-xs">Tahmini Teslimat</p>
              <p class="text-white font-medium">{{ shipment.estimatedDelivery | date:'dd MMM yyyy' }}</p>
              <div *ngIf="shipment.actualDelivery" class="text-green-400 text-xs">
                Teslim Edildi: {{ shipment.actualDelivery | date:'dd MMM yyyy' }}
              </div>
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="mt-4">
            <div class="flex items-center gap-2 text-xs text-gray-500 mb-2">
              <span>Sipariş Alındı</span>
              <div class="flex-1 h-px bg-dark-border"></div>
              <span>Hazırlanıyor</span>
              <div class="flex-1 h-px bg-dark-border"></div>
              <span>Kargoya Verildi</span>
              <div class="flex-1 h-px bg-dark-border"></div>
              <span>Dağıtımda</span>
              <div class="flex-1 h-px bg-dark-border"></div>
              <span>Teslim Edildi</span>
            </div>
            <div class="w-full h-2 bg-dark-bg rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full transition-all duration-500"
                [style.width.%]="getProgress(shipment.status)"
              ></div>
            </div>
          </div>

          <div class="flex items-center gap-4 mt-3 text-xs text-gray-500">
            <span>Müşteri Memnuniyeti: {{ shipment.customerRating }}/5</span>
            <span>Önem Derecesi: {{ shipment.productImportance | titlecase }}</span>
            <span>Çağrı Sayısı: {{ shipment.customerCareCalls }}</span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredShipments.length === 0" class="text-center py-16">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>
        </div>
        <p class="text-gray-400">Bu filtreye uygun kargo bulunamadı.</p>
      </div>
    </div>
  `,
  styles: [``]
})
export class ShippingComponent implements OnInit {
  shipments: Shipment[] = [];
  selectedFilter = 'ALL';

  filters = [
    { label: 'Tümü', value: 'ALL' },
    { label: 'Yolda', value: 'IN_TRANSIT' },
    { label: 'Teslim Edildi', value: 'DELIVERED' },
    { label: 'Beklemede', value: 'PENDING' },
  ];

  ngOnInit(): void {
    this.shipments = MOCK_SHIPMENTS;
  }

  get filteredShipments(): Shipment[] {
    if (this.selectedFilter === 'ALL') return this.shipments;
    if (this.selectedFilter === 'PENDING') {
      return this.shipments.filter(s => s.status === 'PENDING' || s.status === 'PROCESSING');
    }
    return this.shipments.filter(s => s.status === this.selectedFilter);
  }

  get inTransitCount(): number {
    return this.shipments.filter(s => s.status === 'IN_TRANSIT' || s.status === 'SHIPPED').length;
  }

  get deliveredCount(): number {
    return this.shipments.filter(s => s.status === 'DELIVERED').length;
  }

  get pendingCount(): number {
    return this.shipments.filter(s => s.status === 'PENDING' || s.status === 'PROCESSING').length;
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'Beklemede',
      PROCESSING: 'Hazırlanıyor',
      SHIPPED: 'Kargoya Verildi',
      IN_TRANSIT: 'Yolda',
      DELIVERED: 'Teslim Edildi',
      RETURNED: 'İade Edildi',
    };
    return map[status] || status;
  }

  getProgress(status: string): number {
    const map: Record<string, number> = {
      PENDING: 10,
      PROCESSING: 30,
      SHIPPED: 50,
      IN_TRANSIT: 70,
      DELIVERED: 100,
      RETURNED: 0,
    };
    return map[status] || 0;
  }
}

