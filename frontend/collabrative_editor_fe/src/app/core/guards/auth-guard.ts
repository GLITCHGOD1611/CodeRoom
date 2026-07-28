import { CanActivateFn, Router } from '@angular/router';
import  { inject} from '@angular/core';
import { Storage } from '../services/storage';

export const authGuard: CanActivateFn = (route, state) => {
  const storage = inject(Storage);
  const router = inject(Router)
  const token = storage.getToken();

  if(token)
  {
    return true;
  }

  router.navigate(['/login']);

  return false;
};
