import { Component, inject } from '@angular/core';
import { Storage } from '../../../core/services/storage';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  imports: [],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {

storage = inject(Storage);
router = inject(Router)

  logout()
  {
    this.storage.clear();
    this.router.navigate(['/login'])
  }

}
