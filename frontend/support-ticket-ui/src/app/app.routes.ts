import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { TicketsComponent } from './pages/tickets/tickets.component';
import { TicketDetailComponent } from './pages/ticket-detail/ticket-detail.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent},
    { path: 'tickets', component: TicketsComponent },
    { path: 'tickets/:id', component: TicketDetailComponent },
    { path: '', redirectTo: 'login', pathMatch: 'full'}
];
