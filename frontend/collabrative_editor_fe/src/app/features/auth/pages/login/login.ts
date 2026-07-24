import { Component } from '@angular/core'; 
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';



@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  hidePassword = true;

  private http = inject(HttpClient);
  user = {
    email: '',
    password: '',
  };
  loginForm: any;

  onSubmit() {

  if (this.loginForm.invalid) {
    return;
  }

  this.http.post(
    'http://localhost:3000/api/auth/login',
    this.loginForm.value
  ).subscribe({

    next: (res) => {
      console.log('Success:', res);
    },

    error: (err) => {
      console.log('Error:', err);
    }

  });

}
 




}
