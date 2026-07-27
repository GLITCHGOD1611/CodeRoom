import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '../../../../services/auth';



@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  constructor(private authservice:Auth){

  }
  hidePassword = true;

  private http = inject(HttpClient);
  user = {
    email: '',
    password: '',
  };

 login(){
  this.authservice.login(this.user).subscribe({
    next :(res) =>{
      console.log("login succsesfull ",res)
    },
    error : (err) =>
    {
      console.log('Error',err)
    }
  });
 }

  onSubmit() {
this.login()
   
    
  }





}
