import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { TicketService } from '../../core/ticket.service';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule],
  template: `
    <div style="max-width: 800px; margin: 40px auto;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>工单详情</mat-card-title>
        </mat-card-header>

        <mat-card-content style="margin-top: 16px;">
          <div style="margin-bottom: 12px;">
            <a mat-button routerLink="/tickets">返回工单列表</a>
          </div>

          @if (errorMsg()) {
            <p style="color: red;">{{ errorMsg() }}</p>
          }

          @if (ticket(); as t) {
            <div style="font-size: 18px; font-weight: 600; margin-bottom: 10px;">
              #{{ t.id }} - {{ t.title }}
            </div>
            <p style="margin: 0 0 12px; color: #333;">{{ t.description }}</p>
            <div style="font-size: 14px; color: #555; display: flex; flex-direction: column; gap: 6px;">
              <div><strong>租户 ID：</strong>{{ t.tenantId }}</div>
              <div><strong>状态：</strong>{{ t.status }}</div>
              <div><strong>优先级：</strong>{{ t.priority }}</div>
              <div><strong>创建时间：</strong>{{ t.createdAt | date:'yyyy-MM-dd HH:mm' }}</div>
              <div><strong>截止时间：</strong>{{ t.dueAt ? (t.dueAt | date:'yyyy-MM-dd HH:mm') : '-' }}</div>
            </div>
          } @else if (!errorMsg()) {
            <p>正在加载详情...</p>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class TicketDetailComponent implements OnInit {
  ticket = signal<any>(null);
  errorMsg = signal<string>('');

  constructor(
    private route: ActivatedRoute,
    private ticketService: TicketService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMsg.set('无效的工单 ID');
      return;
    }

    this.ticketService.getTicketById(id).subscribe({
      next: (res) => {
        this.ticket.set(res);
      },
      error: (err) => {
        this.errorMsg.set(`加载详情失败（状态码：${err.status ?? '未知'}）`);
      }
    });
  }
}