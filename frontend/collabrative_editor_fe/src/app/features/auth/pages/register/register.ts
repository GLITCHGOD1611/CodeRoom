import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-register',
  imports: [FormsModule],
  templateUrl:'./register.html',
  styleUrl: './register.scss',
})
export class Register {
  constructor(private auth:Auth){}
  data={
    username : "",
    email:"",
    number:"",
    password:""

  }

  register()
  {
    console.log(this.data);
    this.auth.register(this.data).subscribe({
      next:(res)=>{
        console.log("user register succsesfully",res)
      },
      error:(err)=>{
        console.error("error in register user")
      }
    })
  }

  onSubmit() {
this.register()
   
    
  }




}
