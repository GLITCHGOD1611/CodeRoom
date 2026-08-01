import { Component, inject } from '@angular/core';
import { Storage } from '../../../core/services/storage';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Navbar } from './navbar/navbar';
import { Sidebar } from './sidebar/sidebar';
import { SplitAreaComponent, SplitComponent } from 'angular-split';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet,Navbar,Sidebar,SplitComponent, SplitAreaComponent,RouterLink],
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
