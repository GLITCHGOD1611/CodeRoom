import { Routes } from '@angular/router';
import { authRoutes } from './features/auth/auth.rout';
import { dashboardRouter } from './features/dashboard/dashboard.routes';

export const routes: Routes = [
    ...authRoutes,
    ...dashboardRouter
];
