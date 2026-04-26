import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, map, tap, of } from 'rxjs';


export type UserRole = 'ADMIN' | 'CORPORATE' | 'INDIVIDUAL';

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  token: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = 'http://localhost:8080/api/auth';
  private readonly currentUserSubject = new BehaviorSubject<AuthenticatedUser | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.loadUserFromStorage();
  }

  login(username: string, password: string): Observable<AuthenticatedUser> {
    // Mock mode for testing without backend
    if (username === 'admin' && password === 'admin123') {
      const mockUser: AuthenticatedUser = {
        id: 1,
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@datapulse.com',
        role: 'ADMIN',
        token: 'mock-jwt-token-for-testing',
      };
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('datapulse_user', JSON.stringify(mockUser));
      }
      this.currentUserSubject.next(mockUser);
      return of(mockUser);
    }

    return this.http
      .post<JwtResponse>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        map((res) => ({
          id: res.id,
          firstName: res.firstName,
          lastName: res.lastName,
          email: res.email,
          role: res.role,
          token: res.token,
        })),
        tap((user) => {
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('datapulse_user', JSON.stringify(user));
          }
          this.currentUserSubject.next(user);
        })
      );
  }


  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('datapulse_user');
    }
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getToken(): string | null {
    return this.currentUserSubject.value?.token ?? null;
  }

  getUserRole(): UserRole | null {
    return this.currentUserSubject.value?.role ?? null;
  }

  getCurrentUser(): AuthenticatedUser | null {
    return this.currentUserSubject.value;
  }

  private loadUserFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const stored = localStorage.getItem('datapulse_user');
    if (stored) {
      try {
        const user: AuthenticatedUser = JSON.parse(stored);
        this.currentUserSubject.next(user);
      } catch {
        localStorage.removeItem('datapulse_user');
      }
    }
  }
}
