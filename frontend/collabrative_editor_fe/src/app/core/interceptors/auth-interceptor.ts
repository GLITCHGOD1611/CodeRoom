import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Storage } from '../services/storage';



export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const storage = inject(Storage);
  const token = storage.getToken();

  if (token) {

    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(clonedReq);
  }

  return next(req);
};