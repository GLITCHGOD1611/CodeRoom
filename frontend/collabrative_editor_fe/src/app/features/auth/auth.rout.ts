import { Routes } from '@angular/router';

import { AuthLayout } from '../../shared/layouts/auth-layout/auth-layout';

import { Register } from './pages/register/register';
import { Login } from './pages/login/login';


export const authRoutes: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      {
        path : '',
        redirectTo:'login',
        pathMatch: 'full'
      },
      {
        path: 'login',
        component: Login,
      },
      {
        path: 'register',
        component: Register,
      },
    ],
    
    
  },

 
];