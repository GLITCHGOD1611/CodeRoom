import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {envoironment} from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  constructor(private http: HttpClient) {}
  login_api = `${envoironment.base_api}/auth/login`
  register_api=`${envoironment.base_api}/auth/register`

  login(data: any) {
    return this.http.post(this.login_api, data);
  }
  
  register(data : any)
  {
    return this.http.post(this.register_api,data)
  }
}
