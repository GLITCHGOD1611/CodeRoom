import { Routes } from '@angular/router';
import {MainLayout} from '../../shared/layouts/main-layout/main-layout'
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard } from '../../core/guards/auth-guard';
import { WorkspaceCard } from '../../shared/components/workspace-card/workspace-card';
import { Test } from '../../test/test';
import { Workspace } from '../workspace/pages/workspace/workspace';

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
            path: 'workspace/:id',
            component: Workspace
        },
        {
            path:'test',
            component:Test
        }

    ]

}]