import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface CustomerBehavior {
  customerName: string;
  age: number;
  totalPurchase: number;
}

export interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  returnRate: number;
  totalCustomers: number;
  salesByCategory: Record<string, number>;
  salesTrendLabels: string[];
  salesTrendData: number[];
  customerBehavior: CustomerBehavior[];
  ageGroups: Record<string, number>;
  paymentMethods: Record<string, number>;
}

const MOCK_DATA: AnalyticsData = {
  totalRevenue: 1245890.5,
  totalOrders: 3847,
  returnRate: 3.2,
  totalCustomers: 1250,
  salesByCategory: {
    Elektronik: 425000,
    Giyim: 312000,
    Ev: 198000,
    Spor: 156000,
    Kitap: 89000,
    Oyuncak: 56000,
  },
  salesTrendLabels: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran'],
  salesTrendData: [145000, 168000, 192000, 175000, 210000, 245000],
  customerBehavior: [
    { customerName: 'Ahmet Yılmaz', age: 34, totalPurchase: 12500 },
    { customerName: 'Ayşe Kaya', age: 28, totalPurchase: 9800 },
    { customerName: 'Mehmet Demir', age: 45, totalPurchase: 8700 },
    { customerName: 'Fatma Şahin', age: 31, totalPurchase: 7600 },
    { customerName: 'Ali Veli', age: 52, totalPurchase: 6500 },
    { customerName: 'Zeynep Çelik', age: 26, totalPurchase: 5400 },
    { customerName: 'Mustafa Arslan', age: 39, totalPurchase: 4800 },
    { customerName: 'Elif Yıldız', age: 24, totalPurchase: 4200 },
  ],
  ageGroups: {
    '18-25': 320,
    '26-35': 480,
    '36-45': 290,
    '46-55': 120,
    '55+': 40,
  },
  paymentMethods: {
    'Kredi Kartı': 45,
    'Havale/EFT': 25,
    'Kapıda Ödeme': 18,
    'Cüzdan': 8,
    'Diğer': 4,
  },
};

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly apiUrl = 'http://localhost:8080/api/analytics';

  constructor(private http: HttpClient) {}

  getAnalytics(): Observable<AnalyticsData> {
    return this.http.get<AnalyticsData>(this.apiUrl).pipe(
      catchError((err) => {
        console.warn('Analytics API failed, using mock data:', err);
        return of(MOCK_DATA);
      })
    );
  }
}

