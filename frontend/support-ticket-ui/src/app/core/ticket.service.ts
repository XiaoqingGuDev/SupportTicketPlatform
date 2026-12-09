import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { TicketDto, UpdateTicketRequestDto } from './ticket.models';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private baseUrl = `${environment.apiBaseUrl}/api/Tickets`;

  constructor(private http: HttpClient) {}

	getTickets(page = 1, pageSize = 10): Observable<any> {
			const params = new HttpParams()
			.set('page', page)
			.set('pageSize', pageSize);

			return this.http.get<any>(this.baseUrl, { params });
	}

	getTicketById(id: number | string): Observable<any> {
			return this.http.get<any>(`${this.baseUrl}/${id}`);
	}

	createTicket(payload: {
	title: string;
	description: string;
	priority: number;
  }): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload);
  }

  updateTicketStatus(id: number | string, payload: UpdateTicketRequestDto): Observable<TicketDto> {
    return this.http.patch<TicketDto>(`${this.baseUrl}/${id}/status`, payload);
  }
}

    