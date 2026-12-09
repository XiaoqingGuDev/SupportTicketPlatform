import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { TicketService } from '../../core/ticket.service';
import {
  ALLOWED_STATUS_TRANSITIONS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  TicketDto,
  TicketPriority,
  TicketStatus
} from '../../core/ticket.models';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule
  ],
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
              <div><strong>状态：</strong>{{ getStatusText(t.status) }}</div>
              <div><strong>优先级：</strong>{{ getPriorityText(t.priority) }}</div>
              <div><strong>创建时间：</strong>{{ t.createdAt | date:'yyyy-MM-dd HH:mm' }}</div>
              <div><strong>截止时间：</strong>{{ t.dueAt ? (t.dueAt | date:'yyyy-MM-dd HH:mm') : '-' }}</div>
            </div>

            <div style="border: 1px solid #e0e0e0; padding: 14px; margin-top: 20px; border-radius: 6px; background: #fafafa;">
              <div style="font-weight: 600; margin-bottom: 10px;">修改状态</div>
              <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
                <mat-form-field appearance="outline">
                  <mat-label>目标状态</mat-label>
                  <mat-select
                    [ngModel]="selectedStatus()"
                    (ngModelChange)="selectedStatus.set($event)"
                    [disabled]="updating()">
                    @for (s of nextStatusOptions(); track s) {
                      <mat-option [value]="s">{{ getStatusText(s) }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>

                <button
                  mat-flat-button
                  color="primary"
                  (click)="onUpdateStatus()"
                  [disabled]="updating() || selectedStatus() === null">
                  {{ updating() ? '更新中...' : '更新状态' }}
                </button>
              </div>

              @if (successMsg()) {
                <p style="color: green; margin: 4px 0 0;">{{ successMsg() }}</p>
              }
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
  ticket = signal<TicketDto | null>(null);
  errorMsg = signal<string>('');
  successMsg = signal<string>('');
  updating = signal<boolean>(false);
  selectedStatus = signal<TicketStatus | null>(null);

  // 根据当前状态只展示合法的下一状态
  nextStatusOptions = computed<TicketStatus[]>(() => {
    const t = this.ticket();
    return t ? ALLOWED_STATUS_TRANSITIONS[t.status] ?? [] : [];
  });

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
      next: (res: TicketDto) => {
        this.ticket.set(res);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMsg.set(`加载详情失败（状态码：${err.status ?? '未知'}）`);
      }
    });
  }

  onUpdateStatus(): void {
    const t = this.ticket();
    const next = this.selectedStatus();
    if (!t || next === null || this.updating()) {
      return;
    }

    this.updating.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');

    this.ticketService.updateTicketStatus(t.id, { status: next }).subscribe({
      next: (updated: TicketDto) => {
        this.ticket.set(updated);           // 以服务端返回为准刷新
        this.selectedStatus.set(null);      // 可选项随新状态重新计算
        this.updating.set(false);
        this.successMsg.set(`状态已更新为「${this.getStatusText(updated.status)}」`);
      },
      error: (err: HttpErrorResponse) => {
        this.updating.set(false);
        this.errorMsg.set(this.toErrorMessage(err));
      }
    });
  }

  getStatusText(status: TicketStatus): string {
    return TICKET_STATUS_LABELS[status] ?? `状态 ${status}`;
  }

  getPriorityText(priority: TicketPriority): string {
    return TICKET_PRIORITY_LABELS[priority] ?? `优先级 ${priority}`;
  }

  private toErrorMessage(err: HttpErrorResponse): string {
    switch (err.status) {
      case 400:
        // 后端 BadRequest(string) 返回 text/plain，Angular 会把原始文本放在 err.error
        return `状态更新被拒绝：${typeof err.error === 'string' ? err.error : '非法的状态流转'}`;
      case 401:
        return '登录已失效，请重新登录';
      case 403:
        return '无权限操作该工单';
      case 404:
        return '工单不存在或不属于当前租户';
      default:
        return `更新失败（状态码：${err.status ?? '未知'}）`;
    }
  }
}
