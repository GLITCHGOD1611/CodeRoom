import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Storage } from '../../../../core/services/storage';



@Component({
  selector: 'app-sidebar',
  imports: [RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  storage = inject(Storage)
  router = inject(Router)

  logout(){
    console.log("kkkk")
    this.storage.clear();
     this.router.navigate(['/login']);
  }

}
