import { Workspace } from './workspace.model';

export interface WorkspaceResponse {
  success: boolean;
  count: number;
  workspaces: Workspace[];
}