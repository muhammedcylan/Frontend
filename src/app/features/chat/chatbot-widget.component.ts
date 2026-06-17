import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LucideAngularModule } from 'lucide-angular';

declare var Plotly: any;

interface Message {
  text: string;
  isUser: boolean;
  graphId?: string;
  hasGraph?: boolean;
}

@Component({
  selector: 'app-chatbot-widget',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="fixed bottom-6 right-6 z-50 font-sans">
      <button (click)="toggleChat()"
        class="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl transition-all transform hover:scale-110 flex items-center justify-center">
        <lucide-icon [name]="isOpen ? 'x' : 'message-square'" class="w-6 h-6"></lucide-icon>
      </button>

      <div *ngIf="isOpen"
        class="absolute bottom-20 right-0 w-[400px] max-h-[600px] bg-[#1a1c1e] border border-gray-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4">

        <div class="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 flex items-center gap-3">
          <div class="bg-white/20 p-2 rounded-lg">
            <lucide-icon name="bot" class="w-5 h-5 text-white"></lucide-icon>
          </div>
          <div>
            <h3 class="text-white font-bold text-sm">DataPulse AI Analyst</h3>
            <p class="text-blue-100 text-[10px] flex items-center gap-1">
              <span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online
            </p>
          </div>
        </div>

        <div #scrollContainer class="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[450px] bg-[#0f1113]">
          <div *ngFor="let msg of messages; let i = index"
            [ngClass]="msg.isUser ? 'flex justify-end' : 'flex justify-start'">

            <div [ngClass]="msg.isUser ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-[#2a2d31] text-gray-200 rounded-tl-none'"
              class="max-w-[85%] p-3 rounded-2xl shadow-md text-sm relative">

              <div class="flex items-start gap-2">
                <lucide-icon *ngIf="!msg.isUser" name="bot" class="w-4 h-4 mt-0.5 text-blue-400"></lucide-icon>
                <div class="flex flex-col gap-2">
                  <p class="leading-relaxed">{{ msg.text }}</p>
                  <div *ngIf="msg.hasGraph" [id]="msg.graphId" class="mt-2 rounded-lg overflow-hidden bg-white w-full h-64"></div>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="isTyping" class="flex justify-start">
            <div class="bg-[#2a2d31] p-3 rounded-2xl rounded-tl-none flex gap-1">
              <span class="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
              <span class="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span class="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        </div>

        <div class="p-4 bg-[#1a1c1e] border-t border-gray-800">
          <div class="relative flex items-center">
            <input [(ngModel)]="userInput" (keyup.enter)="sendMessage()"
              type="text" placeholder="Verileriniz hakkında bir şey sorun..."
              class="w-full bg-[#0f1113] border border-gray-700 text-white text-sm rounded-xl py-3 px-4 pr-12 focus:outline-none focus:border-blue-500 transition-colors">
            <button (click)="sendMessage()"
              class="absolute right-2 p-2 text-blue-500 hover:text-blue-400 disabled:text-gray-600"
              [disabled]="!userInput.trim() || isTyping">
              <lucide-icon name="send" class="w-5 h-5"></lucide-icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #374151; border-radius: 10px; }
  `]
})
export class ChatbotWidgetComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  isOpen = false;
  isTyping = false;
  userInput = '';
  messages: Message[] = [
    { text: 'Merhaba Haluk! E-ticaret verilerini analiz etmeye hazırım. Ne sormak istersin?', isUser: false }
  ];

  constructor(private http: HttpClient) {}

  ngAfterViewChecked() { this.scrollToBottom(); }

  toggleChat() { this.isOpen = !this.isOpen; }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) {}
  }

  sendMessage() {
    if (!this.userInput.trim() || this.isTyping) return;

    const question = this.userInput;
    this.messages.push({ text: question, isUser: true });
    this.userInput = '';
    this.isTyping = true;

    this.http.post('http://localhost:8001/api/chat/ask', { question }).subscribe({
      next: (res: any) => {
        const graphId = `graph-${Date.now()}`;
        const newMessage: Message = {
          text: res.final_answer,
          isUser: false,
          hasGraph: !!res.visualization_code,
          graphId: res.visualization_code ? graphId : undefined
        };

        this.messages.push(newMessage);
        this.isTyping = false;

        if (res.visualization_code) {
          // Grafik verisini çizdirmek için kısa bir gecikme (DOM'un oluşması için)
          setTimeout(() => this.renderGraph(graphId, res.visualization_code), 100);
        }
      },
      error: () => {
        this.isTyping = false;
        this.messages.push({ text: 'Üzgünüm, şu an teknik bir sorun yaşıyorum.', isUser: false });
      }
    });
  }

  private renderGraph(elementId: string, plotData: any) {
    try {
      const data = typeof plotData === 'string' ? JSON.parse(plotData) : plotData;
      Plotly.newPlot(elementId, data.data, data.layout, { responsive: true, displayModeBar: false });
    } catch (e) {
      console.error('Grafik çizilemedi:', e);
    }
  }
}
