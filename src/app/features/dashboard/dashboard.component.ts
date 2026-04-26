import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { Subscription } from 'rxjs';
import { AnalyticsService, AnalyticsData } from '../../core/services/analytics.service';

Chart.register(...registerables);

interface KpiCard {
  label: string;
  value: string;
  change: string;
  icon: string;
  gradient: string;
  glowColor: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen space-y-8" style="background: #0f172a;">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Dashboard</h1>
          <p class="text-gray-400 mt-1 text-sm">Amazon Sales & Customer Behavior analizleri</p>
        </div>
        <div class="flex items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border"
            [class.bg-green-500\/10]="!isMock"
            [class.border-green-500\/30]="!isMock"
            [class.text-green-400]="!isMock"
            [class.bg-amber-500\/10]="isMock"
            [class.border-amber-500\/30]="isMock"
            [class.text-amber-400]="isMock"
          >
            <span class="w-1.5 h-1.5 rounded-full" [class.bg-green-400]="!isMock" [class.bg-amber-400]="isMock"></span>
            {{ isMock ? 'Mock Veri' : 'Canlı Veri' }}
          </span>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          *ngFor="let kpi of kpiCards; let i = index"
          class="relative rounded-2xl p-5 border overflow-hidden group transition-transform duration-300 hover:-translate-y-1"
          style="background: #1e293b; border-color: #334155;"
          [style.--glow]="kpi.glowColor"
        >
          <!-- Glow effect -->
          <div
            class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            [style.background]="'radial-gradient(circle at 50% 0%, ' + kpi.glowColor + '20, transparent 70%)'"
          ></div>

          <div class="relative z-10">
            <div class="flex items-center justify-between mb-3">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center"
                [style.background]="kpi.gradient"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"></svg>
              </div>
              <span class="text-xs font-medium px-2 py-1 rounded-lg"
                [class.text-green-400]="kpi.change.startsWith('+')"
                [class.bg-green-500\/10]="kpi.change.startsWith('+')"
                [class.text-red-400]="kpi.change.startsWith('-')"
                [class.bg-red-500\/10]="kpi.change.startsWith('-')"
              >{{ kpi.change }}</span>
            </div>
            <p class="text-gray-400 text-sm">{{ kpi.label }}</p>
            <p class="text-2xl font-bold text-white mt-1">{{ kpi.value }}</p>
          </div>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Sales Trend (Line) -->
        <div class="rounded-2xl p-5 border" style="background: #1e293b; border-color: #334155;">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
              </div>
              <h3 class="text-white font-semibold">Satış Trendi</h3>
            </div>
            <span class="text-xs text-gray-500">Son 6 Ay</span>
          </div>
          <div class="relative h-72">
            <canvas #salesTrendChart></canvas>
          </div>
        </div>

        <!-- Category Distribution (Doughnut) -->
        <div class="rounded-2xl p-5 border" style="background: #1e293b; border-color: #334155;">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
              </div>
              <h3 class="text-white font-semibold">Kategori Dağılımı</h3>
            </div>
          </div>
          <div class="relative h-72">
            <canvas #categoryChart></canvas>
          </div>
        </div>

        <!-- Age Groups (Bar) -->
        <div class="rounded-2xl p-5 border" style="background: #1e293b; border-color: #334155;">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
              <h3 class="text-white font-semibold">Yaş Grupları</h3>
            </div>
          </div>
          <div class="relative h-72">
            <canvas #ageGroupChart></canvas>
          </div>
        </div>

        <!-- Payment Methods (Polar Area) -->
        <div class="rounded-2xl p-5 border" style="background: #1e293b; border-color: #334155;">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
              </div>
              <h3 class="text-white font-semibold">Ödeme Yöntemleri</h3>
            </div>
          </div>
          <div class="relative h-72">
            <canvas #paymentChart></canvas>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('salesTrendChart') salesTrendRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') categoryRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('ageGroupChart') ageGroupRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('paymentChart') paymentRef!: ElementRef<HTMLCanvasElement>;

  analytics: AnalyticsData | null = null;
  isMock = false;
  kpiCards: KpiCard[] = [];

  private sub: Subscription | null = null;
  private charts: any[] = [];

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit(): void {
    this.sub = this.analyticsService.getAnalytics().subscribe({
      next: (data) => {
        this.analytics = data;
        this.isMock = this.detectMock(data);
        this.buildKpiCards(data);
      },
      error: (err) => {
        console.error('Analytics fetch error:', err);
      },
    });
  }

  ngAfterViewInit(): void {
    // Wait for data + DOM
    setTimeout(() => this.initCharts(), 300);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.charts.forEach((c) => c.destroy());
    this.charts = [];
  }

  private detectMock(data: AnalyticsData): boolean {
    // Simple heuristic: if payment methods exactly match mock values
    const mockPm = { 'Kredi Kartı': 45, 'Havale/EFT': 25, 'Kapıda Ödeme': 18, 'Cüzdan': 8, 'Diğer': 4 };
    return JSON.stringify(data.paymentMethods) === JSON.stringify(mockPm);
  }

  private buildKpiCards(data: AnalyticsData): void {
    this.kpiCards = [
      {
        label: 'Total Revenue',
        value: '$' + (data.totalRevenue ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        change: '+12.5%',
        icon: 'dollar-sign',
        gradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
        glowColor: '#3b82f6',
      },
      {
        label: 'Order Volume',
        value: (data.totalOrders ?? 0).toLocaleString('en-US'),
        change: '+8.2%',
        icon: 'shopping-bag',
        gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
        glowColor: '#8b5cf6',
      },
      {
        label: 'Return Rate',
        value: (data.returnRate ?? 0).toFixed(1) + '%',
        change: '-2.1%',
        icon: 'refresh-cw',
        gradient: 'linear-gradient(135deg, #ef4444, #f97316)',
        glowColor: '#ef4444',
      },
      {
        label: 'Customer Loyalty',
        value: (data.totalCustomers ?? 0).toLocaleString('en-US'),
        change: '+5.7%',
        icon: 'users',
        gradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
        glowColor: '#10b981',
      },
    ];
  }

  private initCharts(): void {
    if (!this.analytics) return;
    this.initSalesTrendChart();
    this.initCategoryChart();
    this.initAgeGroupChart();
    this.initPaymentChart();
  }

  // ------------------------------------------------------------------
  // 1. Sales Trend — Line Chart
  // ------------------------------------------------------------------
  private initSalesTrendChart(): void {
    const ctx = this.salesTrendRef?.nativeElement?.getContext('2d');
    if (!ctx) return;

    const labels = this.analytics!.salesTrendLabels;
    const data = this.analytics!.salesTrendData;

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Aylık Gelir ($)',
          data,
          borderColor: '#3b82f6',
          backgroundColor: (context: any) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return 'rgba(59, 130, 246, 0.1)';
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(59, 130, 246, 0.35)');
            gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
            return gradient;
          },
          borderWidth: 3,
          pointBackgroundColor: '#0f172a',
          pointBorderColor: '#3b82f6',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          tension: 0.4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label: (ctx) => ` $${Number(ctx.parsed.y).toLocaleString('en-US')}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: '#334155' },
            ticks: { color: '#94a3b8', font: { size: 11 } },
          },
          y: {
            grid: { color: '#334155' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: (value) => `$${Number(value).toLocaleString('en-US')}`,
            },
          },
        },
      },
    });
    this.charts.push(chart);
  }

  // ------------------------------------------------------------------
  // 2. Category Distribution — Doughnut Chart
  // ------------------------------------------------------------------
  private initCategoryChart(): void {
    const ctx = this.categoryRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics?.salesByCategory) return;

    const entries = Object.entries(this.analytics.salesByCategory);
    const labels = entries.map(([k]) => k);
    const data = entries.map(([, v]) => Number(v));
    const colors = this.generatePalette(entries.length);

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: '#1e293b',
          borderWidth: 3,
          hoverOffset: 12,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#94a3b8',
              padding: 16,
              usePointStyle: true,
              pointStyle: 'circle',
              font: { size: 12 },
            },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: (context) => {
                const val = context.parsed;
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0';
                return ` ${context.label}: $${val.toLocaleString()} (${pct}%)`;
              },
            },
          },
        },
      },
    });
    this.charts.push(chart);
  }

  // ------------------------------------------------------------------
  // 3. Age Groups — Bar Chart
  // ------------------------------------------------------------------
  private initAgeGroupChart(): void {
    const ctx = this.ageGroupRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics?.ageGroups) return;

    const entries = Object.entries(this.analytics.ageGroups);
    const labels = entries.map(([k]) => k);
    const data = entries.map(([, v]) => Number(v));

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Müşteri Sayısı',
          data,
          backgroundColor: [
            'rgba(16, 185, 129, 0.8)',
            'rgba(59, 130, 246, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
          ],
          borderColor: [
            '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444',
          ],
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y} müşteri`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
          },
          y: {
            grid: { color: '#334155' },
            ticks: { color: '#94a3b8', font: { size: 11 } },
          },
        },
      },
    });
    this.charts.push(chart);
  }

  // ------------------------------------------------------------------
  // 4. Payment Methods — Polar Area Chart
  // ------------------------------------------------------------------
  private initPaymentChart(): void {
    const ctx = this.paymentRef?.nativeElement?.getContext('2d');
    if (!ctx || !this.analytics?.paymentMethods) return;

    const entries = Object.entries(this.analytics.paymentMethods);
    const labels = entries.map(([k]) => k);
    const data = entries.map(([, v]) => Number(v));

    const chart = new Chart(ctx, {
      type: 'polarArea',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: [
            'rgba(59, 130, 246, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(239, 68, 68, 0.7)',
          ],
          borderColor: '#1e293b',
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#94a3b8',
              padding: 16,
              usePointStyle: true,
              pointStyle: 'circle',
              font: { size: 12 },
            },
          },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed;
                const total = ctx.dataset.data.reduce((a: number, b: number) => a + b, 0);
                const pct = (total as unknown as number) > 0
  ? (((val as unknown as number) / (total as unknown as number)) * 100).toFixed(1)
  : '0';
                return ` ${ctx.label}: %${pct}`;
              },
            },
          },
        },
        scales: {
          r: {
            grid: { color: '#334155' },
            ticks: { display: false, backdropColor: 'transparent' },
            pointLabels: {
              display: true,
              centerPointLabels: true,
              font: { size: 11 },
              color: '#94a3b8',
            },
          },
        },
      },
    });
    this.charts.push(chart);
  }

  private generatePalette(count: number): string[] {
    const palette = [
      '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
      '#10b981', '#06b6d4', '#ef4444', '#6366f1',
      '#84cc16', '#f97316',
    ];
    return Array.from({ length: count }, (_, i) => palette[i % palette.length]);
  }
}

