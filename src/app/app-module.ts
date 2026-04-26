import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withFetch, HTTP_INTERCEPTORS } from '@angular/common/http';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  LayoutDashboard,
  ShoppingCart,
  User,
  Truck,
  MessageSquare,
  BarChart2,
  Settings,
  LogOut,
  Package,
  BarChart3,
  Bot,
  X,
  Send,
} from 'lucide-angular';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { LayoutComponent } from './features/layout/layout.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ChatComponent } from './features/chat/chat.component';
import { ChatbotWidgetComponent } from './features/chat/chatbot-widget.component';
import { Login } from './components/login/login';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ProductAnalysisComponent } from './features/product-analysis/product-analysis.component';
import { ShippingComponent } from './features/shipping/shipping.component';
import { ProfileComponent } from './features/profile/profile.component';
import { OrdersComponent } from './features/orders/orders.component';

@NgModule({
  declarations: [App, LayoutComponent, LoginComponent, RegisterComponent, Login],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    LucideAngularModule,
    // Standalone bileşenleri buraya eklemeye devam ediyoruz
    DashboardComponent,
    ChatComponent,
    ChatbotWidgetComponent,
    ProductAnalysisComponent,
    ShippingComponent,
    ProfileComponent,
    OrdersComponent,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay()),

    // Modern HTTP ayarı (Hata almamak için kritik)
    provideHttpClient(withFetch()),

    // JWT Interceptor - tüm HTTP isteklerine token ekle
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },

    // İkonların sisteme tanıtılması
    {
      provide: LUCIDE_ICONS,

      multi: true,
      useValue: new LucideIconProvider({
        LayoutDashboard,
        ShoppingCart,
        User,
        Truck,
        MessageSquare,
        BarChart2,
        Settings,
        LogOut,
        Package,
        BarChart3,
        Bot,
        X,
        Send,
      }),
    },
  ],
  bootstrap: [App],
})
export class AppModule {}
