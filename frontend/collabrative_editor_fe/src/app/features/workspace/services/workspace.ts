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
private readonly updateWorkspaceUrl = `${envoironment.base_api}/api/workspaces`;
private readonly deleteWorkspaceUrl = `${envoironment.base_api}/api/workspaces`;
  getAllWorkspaces(){
    return this.http.get<WorkspaceResponse>(this.workspaceUrl);
  }
  createWorkspace(data : any){
    return this.http.post(this.creteWorkspaceUrl,data);

  }
  deleteWorkspace(id: string) {
  return this.http.delete(`${this.deleteWorkspaceUrl}/${id}`);
}

updateWorkspace(id: string, data: any) {
  return this.http.put(
    `${this.updateWorkspaceUrl}/${id}`,
    data
  );
}

addMember(workspaceId: string, username: string) {
  return this.http.post(
    `${this.workspaceUrl}/${workspaceId}/members`,
    { username }
  );
}

}
