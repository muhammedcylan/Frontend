import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ChatResponse } from '../../core/services/chat';

declare var Plotly: any;

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-screen bg-[#0f1113] text-white p-4">
      <div class="flex-1 overflow-y-auto space-y-4 mb-4 p-4" #scrollContainer>
        <div *ngFor="let msg of messages" [ngClass]="msg.isUser ? 'text-right' : 'text-left'">
          <div [ngClass]="msg.isUser ? 'bg-blue-600' : 'bg-[#2a2d31]'"
               class="inline-block p-3 rounded-xl max-w-[80%] shadow-lg">
            <p class="text-sm">{{ msg.text }}</p>
            <div *ngIf="msg.graphId" [id]="msg.graphId" class="mt-3 bg-white rounded-lg w-full h-64"></div>
          </div>
        </div>
      </div>

      <div class="flex gap-2 p-4 bg-[#1a1c1e] rounded-xl border border-gray-800">
        <input [(ngModel)]="userInput" (keyup.enter)="send()"
               placeholder="Verilere soru sor..."
               class="flex-1 bg-transparent border-none focus:outline-none text-sm">
        <button (click)="send()" class="bg-blue-600 px-4 py-2 rounded-lg font-bold">Sor</button>
      </div>
    </div>
  `
})
export class ChatComponent {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  userInput: string = '';
  messages: any[] = [];

  constructor(private http: HttpClient) {}

  send() {
    if (!this.userInput.trim()) return;

    const userText = this.userInput;
    this.messages.push({ text: userText, isUser: true });
    this.userInput = '';

    this.http.post<ChatResponse>('http://localhost:8001/api/chat/ask', { question: userText })
      .subscribe({
        next: (res) => {
          const graphId = res.visualization_code ? 'graph-' + Date.now() : null;
          this.messages.push({
            text: res.final_answer,
            isUser: false,
            graphId: graphId
          });

          if (graphId && res.visualization_code) {
            setTimeout(() => {
              try {
                const plotData = typeof res.visualization_code === 'string'
                  ? JSON.parse(res.visualization_code)
                  : res.visualization_code;
                Plotly.newPlot(graphId, plotData.data, plotData.layout);
              } catch (e) {
                console.error("Grafik çizilemedi", e);
              }
            }, 200);
          }
        },
        error: () => this.messages.push({ text: 'Hata oluştu!', isUser: false })
      });
  }
}
