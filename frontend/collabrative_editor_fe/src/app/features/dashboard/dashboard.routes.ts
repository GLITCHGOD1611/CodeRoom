import { Routes } from '@angular/router';
import {MainLayout} from '../../shared/layouts/main-layout/main-layout'
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard } from '../../core/guards/auth-guard';

export const dashboardRouter:Routes = [{
    path:'',
    component:MainLayout,
    canActivate:[authGuard],
    children:[
        {
            path:'dashboard',
            component:Dashboard
            
        }
    ]

}]