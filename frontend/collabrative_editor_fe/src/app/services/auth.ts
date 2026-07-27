import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  constructor(private http: HttpClient) {}
  login_api = "http://localhost:5000/auth/login"
  register_api="http://localhost:5000/auth/register"

  login(data: any) {
    return this.http.post(this.login_api, data);
  }
  
  register(data : any)
  {
    return this.http.post(this.register_api,data)
  }
}
