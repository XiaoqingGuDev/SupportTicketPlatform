import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <div style="max-width: 400px; margin: 60px auto;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>登录</mat-card-title>
        </mat-card-header>

        <mat-card-content style="display: flex; flex-direction: column; gap: 12px; margin-top: 16px;">
          <mat-form-field appearance="outline">
            <mat-label>邮箱</mat-label>
            <input matInput type="email" [(ngModel)]="email" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>密码</mat-label>
            <input matInput type="password" [(ngModel)]="password" />
          </mat-form-field>

          <button mat-flat-button color="primary" (click)="onLogin()">
            登录
          </button>

          @if (message) {
            <p style="margin: 8px 0 0;">{{ message }}</p>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  message = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin(): void {
    this.message = '正在登录...';

    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        console.log('登录回调 next 触发:', res);
        this.message = `登录成功！租户：${res.tenantName ?? ''}，用户：${res.email ?? this.email}`;  
        this.router.navigate(['/tickets']).then((ok) => {
        console.log('路由跳转结果:', ok)
        });  
      },
      error: (err) => {
        console.log('登录回调 error 触发:', err);
        this.message = `登录失败（状态码：${err.status ?? '未知'}）`;
      }
    });
  }
}