import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueChangePercent: number;
  ordersChangePercent: number;
  customersChangePercent: number;
  productsChangePercent: number;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardStatsService {
  private readonly apiUrl = 'http://localhost:8080/api/stats';

  constructor(private http: HttpClient) {}

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(this.apiUrl);
  }
}

