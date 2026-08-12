export interface WorkspaceFile {
  _id: string;
  name: string;
  language: string;
  content: string;
  workspace: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceFilesResponse {
  success: boolean;
  data: {
    currentPage: number;
    files: WorkspaceFile[];
    totalFiles: number;
    totalPages: number;
  };
}

export interface FileResponse {
  success: boolean;
  data: WorkspaceFile;
}