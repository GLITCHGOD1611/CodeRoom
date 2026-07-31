import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  imports: [ RouterOutlet],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  
})
export class AuthLayout implements AfterViewInit{
 ngAfterViewInit() {
    const video = document.querySelector('.bg-video') as HTMLVideoElement;

    if (video) {
      video.muted = true;
      video.play().catch(error => {
        console.log('Autoplay blocked:', error);
      });
    }
  }
}
