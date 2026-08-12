import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { envoironment } from '../../../../environments/environment';

import { WorkspaceFilesResponse, FileResponse, WorkspaceFile } from '../models/file.model';

@Injectable({
  providedIn: 'root',
})
export class FileService {

  http = inject(HttpClient);

  private readonly fileUrl = `${envoironment.base_api}/api`;

  getWorkspaceFiles(workspaceId: string) {
    return this.http.get<WorkspaceFilesResponse>(
      `${this.fileUrl}/workspaces/${workspaceId}/files`
    );
  }


  createFile(workspaceId: string, data: any) {
    return this.http.post(
      `${this.fileUrl}/workspaces/${workspaceId}/files`,
      data
    );
  }

  getFileById(id: string) {
    return this.http.get<FileResponse>(
      `${this.fileUrl}/files/${id}`
    );
  }

  updateFile(id: string, data: any) {
    return this.http.put(
      `${this.fileUrl}/files/${id}`,
      data
    );
  }

  deleteFile(id: string) {
    return this.http.delete(
      `${this.fileUrl}/files/${id}`
    );
  }

  renameFile(id: string, name: string) {
  return this.http.put(
    `${this.fileUrl}/files/${id}`,
    { name }
  );
}
}
