export interface Workspace {
  _id: string;
  name: string;
  description: string;
  owner: string;
  members: string[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}