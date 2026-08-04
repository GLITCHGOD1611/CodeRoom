import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { envoironment } from '../../../../environments/environment';
import { WorkspaceResponse } from '../models/workspace-response.model';



@Injectable({
  providedIn: 'root',
})
export class WorkspaceService {
  http = inject(HttpClient)
private readonly workspaceUrl = `${envoironment.base_api}/api/workspaces`;
private readonly creteWorkspaceUrl = `${envoironment.base_api}/api/workspaces`;
  getAllWorkspaces(){
    return this.http.get<WorkspaceResponse>(this.workspaceUrl);
  }
  createWorkspace(data : any){
    return this.http.post(this.creteWorkspaceUrl,data);

  }

}
