import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'st_token';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    const url = `${environment.apiBaseUrl}/api/Auth/login`;
    const body = { email, password };

    return this.http.post<any>(url, body).pipe(
      tap((response) => {
        if (response && response.token) {
          localStorage.setItem(this.tokenKey, response.token);
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}