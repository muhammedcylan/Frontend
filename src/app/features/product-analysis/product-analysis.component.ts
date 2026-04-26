import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { Subscription } from 'rxjs';
import { AnalyticsService, AnalyticsData } from '../../core/services/analytics.service';

Chart.register(...registerables);

@Component({
  selector: 'app-product-analysis',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Ürün Analizi</h1>
          <p class="text-gray-400 mt-1">Kategori bazlı satış ve performans analizleri</p>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <p class="text-gray-400 text-sm">Toplam Gelir</p>
          <p class="text-2xl font-bold text-white mt-1">\${{ analytics?.totalRevenue | number:'1.2-2' }}</p>
          <span class="text-green-400 text-xs">+12.5% geçen aya göre</span>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <p class="text-gray-400 text-sm">Toplam Sipariş</p>
          <p class="text-2xl font-bold text-white mt-1">{{ analytics?.totalOrders | number }}</p>
          <span class="text-green-400 text-xs">+8.2% geçen aya göre</span>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <p class="text-gray-400 text-sm">İade Oranı</p>
          <p class="text-2xl font-bold text-white mt-1">{{ analytics?.returnRate }}%</p>
          <span class="text-green-400 text-xs">-2.1% geçen aya göre</span>
        </div>
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <p class="text-gray-400 text-sm">Aktif Müşteri</p>
          <p class="text-2xl font-bold text-white mt-1">{{ analytics?.totalCustomers | number }}</p>
          <span class="text-green-400 text-xs">+5.7% geçen aya göre</span>
        </div>
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Category Sales -->
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <h3 class="text-white font-semibold mb-4">Kategori Bazlı Satışlar</h3>
          <div class="relative h-72">
            <canvas #categoryChart></canvas>
          </div>
        </div>

        <!-- Sales Trend -->
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <h3 class="text-white font-semibold mb-4">Satış Trendi</h3>
          <div class="relative h-72">
            <canvas #trendChart></canvas>
          </div>
        </div>

        <!-- Age Groups -->
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <h3 class="text-white font-semibold mb-4">Yaş Grupları Dağılımı</h3>
          <div class="relative h-72">
            <canvas #ageChart></canvas>
          </div>
        </div>

        <!-- Payment Methods -->
        <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
          <h3 class="text-white font-semibold mb-4">Ödeme Yöntemleri</h3>
          <div class="relative h-72">
            <canvas #paymentChart></canvas>
          </div>
        </div>
      </div>

      <!-- Customer Behavior Table -->
      <div class="bg-dark-card border border-dark-border rounded-2xl p-5">
        <h3 class="text-white font-semibold mb-4">Müşteri Davranışları</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="text-xs text-gray-400 uppercase border-b border-dark-border">
              <tr>
                <th class="px-4 py-3">Müşteri</th>
                <th class="px-4 py-3">Yaş</th>
                <th class="px-4 py-3">Toplam Harcama</th>
                <th class="px-4 py-3">Segment</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let customer of analytics?.customerBehavior" class="border-b border-dark-border hover:bg-dark-hover transition-colors">
                <td class="px-4 py-3 text-white">{{ customer.customerName }}</td>
                <td class="px-4 py-3 text-gray-300">{{ customer.age }}</td>
                <td class="px-4 py-3 text-brand-primary font-medium">\${{ customer.totalPurchase | number:'1.2-2' }}</td>
                <td class="px-4 py-3">
                  <span
                    class="px-2 py-1 rounded-lg text-xs font-medium"
                    [class.bg-purple-500/10]="customer.totalPurchase >= 10000"
                    [class.text-purple-400]="customer.totalPurchase >= 10000"
                    [class.bg-blue-500/10]="customer.totalPurchase >= 5000 && customer.totalPurchase < 10000"
                    [class.text-blue-400]="customer.totalPurchase >= 5000 && customer.totalPurchase < 10000"
                    [class.bg-gray-500/10]="customer.totalPurchase < 5000"
                    [class.text-gray-400]="customer.totalPurchase < 5000"
                  >
                    {{ customer.totalPurchase >= 10000 ? 'VIP' : customer.totalPurchase >= 5000 ? 'Premium' : 'Standart' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [``]
})
export class ProductAnalysisComponent implements OnInit {
  @ViewChild('categoryChart') categoryRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('trendChart') trendRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('ageChart') ageRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('paymentChart') paymentRef!: ElementRef<HTMLCanvasElement>;

  analytics: AnalyticsData | null = null;
  private sub: Subscription | null = null;
  private charts: Chart[] = [];

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit(): void {
    this.sub = this.analyticsService.getAnalytics().subscribe({
      next: (data) => {
        this.analytics = data;
        setTimeout(() => this.initCharts(), 300);
      },
      error: (err) => console.error('Analytics error:', err),
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.charts.forEach((c) => c.destroy());
    this.charts = [];
  }

  private initCharts(): void {
    if (!this.analytics) return;
    this.initCategoryChart();
    this.initTrendChart();
    this.initAgeChart();
    this.initPaymentChart();
  }

  private initCategoryChart(): void {
    const ctx = this.categoryRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics?.salesByCategory) return;
    const entries = Object.entries(this.analytics.salesByCategory);
    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: entries.map(([k]) => k),
        datasets: [{
          label: 'Satış ($)',
          data: entries.map(([, v]) => v),
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
          ],
          borderRadius: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
        },
      },
    });
    this.charts.push(chart);
  }

  private initTrendChart(): void {
    const ctx = this.trendRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics) return;
    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.analytics.salesTrendLabels,
        datasets: [{
          label: 'Aylık Gelir',
          data: this.analytics.salesTrendData,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
        },
      },
    });
    this.charts.push(chart);
  }

  private initAgeChart(): void {
    const ctx = this.ageRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics?.ageGroups) return;
    const entries = Object.entries(this.analytics.ageGroups);
    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: entries.map(([k]) => k),
        datasets: [{
          data: entries.map(([, v]) => v),
          backgroundColor: [
            '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444',
          ],
          borderColor: '#1e293b',
          borderWidth: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', padding: 16, usePointStyle: true },
          },
        },
      },
    });
    this.charts.push(chart);
  }

  private initPaymentChart(): void {
    const ctx = this.paymentRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics?.paymentMethods) return;
    const entries = Object.entries(this.analytics.paymentMethods);
    const chart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: entries.map(([k]) => k),
        datasets: [{
          data: entries.map(([, v]) => v),
          backgroundColor: [
            '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444',
          ],
          borderColor: '#1e293b',
          borderWidth: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', padding: 16, usePointStyle: true },
          },
        },
      },
    });
    this.charts.push(chart);
  }
}

