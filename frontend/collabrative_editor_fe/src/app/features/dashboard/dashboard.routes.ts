import { Routes } from '@angular/router';
import {MainLayout} from '../../shared/layouts/main-layout/main-layout'
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard } from '../../core/guards/auth-guard';
import { WorkspaceCard } from '../../shared/components/workspace-card/workspace-card';
import { Test } from '../../test/test';

export const dashboardRouter:Routes = [{
    path:'',
    component:MainLayout,
    canActivate:[authGuard],
    children:[
        {
            path:'dashboard',
            component:Dashboard
            
        },
        {
            path:'workplace',
            component:WorkspaceCard
        },
        {
            path:'test',
            component:Test
        }

    ]

}]