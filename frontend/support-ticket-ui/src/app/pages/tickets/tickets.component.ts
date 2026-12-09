import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { TicketService } from '../../core/ticket.service';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule
  ],
  template: `
    <div style="max-width: 800px; margin: 40px auto;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>工单列表（共 {{ totalCount() }} 条）</mat-card-title>
        </mat-card-header>

        <mat-card-content style="margin-top: 16px;">
          <div style="margin-bottom: 16px;">
            <a mat-button routerLink="/login">返回登录页</a>
          </div>

        <div style="border: 1px solid #e0e0e0; padding: 14px; margin-bottom: 20px; border-radius: 6px; background: #fafafa;">
        <div style="font-weight: 600; margin-bottom: 10px;">新建工单</div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
            <mat-form-field appearance="outline">
            <mat-label>标题</mat-label>
            <input matInput [(ngModel)]="title" placeholder="例如：VPN 连接超时" />
            </mat-form-field>

            <mat-form-field appearance="outline">
            <mat-label>描述</mat-label>
            <textarea matInput rows="2" [(ngModel)]="description" placeholder="简要描述问题现象"></textarea>
            </mat-form-field>

            <mat-form-field appearance="outline">
            <mat-label>优先级</mat-label>
            <mat-select [(ngModel)]="priority">
                @for (opt of priorityOptions; track opt.value) {
                <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
                }
            </mat-select>
            </mat-form-field>

            <div>
            <button mat-flat-button color="primary" (click)="onCreate()" [disabled]="submitting()">
                {{ submitting() ? '提交中...' : '创建工单' }}
            </button>
            </div>
        </div>
        </div>

          @if (errorMsg()) {
            <p style="color: red;">{{ errorMsg() }}</p>
          }

          @for (item of tickets(); track item.id ?? $index) {
            <div style="border: 1px solid #ddd; padding: 14px; margin-bottom: 12px; border-radius: 6px;">
              <div style="font-size: 16px; font-weight: 600; margin-bottom: 6px;">
                #{{ item.id }} - {{ item.title }}
              </div>
              <p style="margin: 0 0 8px; color: #444;">{{ item.description }}</p>
              <div style="font-size: 13px; color: #666; display: flex; gap: 16px; flex-wrap: wrap;">
                <span>租户：{{ item.tenantId }}</span>
                <span>状态：{{ getStatusText(item.status) }}</span>
                <span>优先级：{{ getPriorityText(item.priority) }}</span>
                <span>创建时间：{{ item.createdAt | date:'yyyy-MM-dd HH:mm' }}</span>
              </div>
              <div style="margin-top: 10px;">
                <a mat-button color="primary" [routerLink]="['/tickets', item.id]">查看详情</a>
              </div>
            </div>
          } @empty {
            <p>暂无工单数据</p>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class TicketsComponent implements OnInit {
  tickets = signal<any[]>([]);
  totalCount = signal<number>(0);
  errorMsg = signal<string>('');
  submitting = signal<boolean>(false);

  title = '';
  description = '';
  priority = 2;

  priorityOptions = [
    { value: 1, label: '1 - 低' },
    { value: 2, label: '2 - 中' },
    { value: 3, label: '3 - 高' },
    { value: 4, label: '4 - 紧急' }
  ];

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.errorMsg.set('');
    this.ticketService.getTickets().subscribe({
      next: (res) => {
        this.tickets.set(res?.items ?? []);
        this.totalCount.set(res?.totalCount ?? 0);
      },
      error: (err) => {
        this.errorMsg.set(`加载失败（状态码：${err.status ?? '未知'}）`);
      }
    });
  }

  onCreate(): void {
    if (!this.title.trim()) {
      this.errorMsg.set('请先填写工单标题');
      return;
    }

    this.submitting.set(true);
    this.errorMsg.set('');

    this.ticketService.createTicket({
      title: this.title.trim(),
      description: this.description.trim(),
      priority: Number(this.priority) || 2
    }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.title = '';
        this.description = '';
        this.priority = 2;
        this.loadTickets();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(`创建失败（状态码：${err.status ?? '未知'}）`);
      }
    });
  }

  getStatusText(status: number): string {
    const statusMap: Record<number, string> = {
      0: '新建',
      1: '处理中',
      2: '已解决',
      3: '已关闭'
    };
    return statusMap[status] ?? `状态 ${status}`;
  }

  getPriorityText(priority: number): string {
    const priorityMap: Record<number, string> = {
      1: '低',
      2: '中',
      3: '高',
      4: '紧急'
    };
    return priorityMap[priority] ?? `优先级 ${priority}`;
  }
}