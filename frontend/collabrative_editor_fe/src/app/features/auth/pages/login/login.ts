import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '../../services/auth';
import { Storage } from '../../../../core/services/storage';
import { Router } from '@angular/router';


                                                                                                         

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
}) 
export class Login {
  
  constructor(private authservice:Auth,
    private storage : Storage,
    private router : Router
  ){}
  hidePassword = true;

  private http = inject(HttpClient);
  user = {
    email: '',
    password: '',
  };

 login(){
  this.authservice.login(this.user).subscribe({
    next :(res : any) =>{
      console.log("login succsesfull ",res);
      this.storage.saveToken(res.token);
      this.storage.saveUser(res.user);
      this.router.navigate(['/dashboard'],
      {
        replaceUrl:true
      })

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
