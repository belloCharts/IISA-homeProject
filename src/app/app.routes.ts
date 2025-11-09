import { PaginatedTableComponent } from './components/paginated-table/paginated-table.component';
import { Routes } from '@angular/router';
import { ChartsComponent } from './components/charts/charts.component';
import { CandidatesTableComponent } from './components/candidates-table/candidates-table.component';

export const routes: Routes = [
    { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: CandidatesTableComponent },
    { path: 'charts', component: ChartsComponent },
    { path: 'table', component: CandidatesTableComponent },
    { path: '**', redirectTo: '/dashboard' }
    
];
