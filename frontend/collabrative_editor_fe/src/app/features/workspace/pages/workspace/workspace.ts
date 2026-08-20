import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FileService } from '../../../file/services/file-service';
import { MatDialog } from '@angular/material/dialog';
import {
  WorkspaceFile,
  WorkspaceFilesResponse
} from '../../../file/models/file.model';
import { CreateFileDialog } from '../../../file/components/create-file-dialog/create-file-dialog';
import { CodeEditor } from '../../../../shared/components/code-editor/code-editor';
import { SocketService } from '../../../../shared/services/socket';
import { WorkspaceService } from '../../services/workspace';

@Component({
  selector: 'app-workspace',
  imports: [CodeEditor],
  templateUrl: './workspace.html',
  styleUrl: './workspace.scss',
})
export class Workspace implements OnInit {

  route = inject(ActivatedRoute);
  fileService = inject(FileService);
  files: WorkspaceFile[] = [];
  dialog = inject(MatDialog);
  socketService = inject(SocketService);
  workspaceService = inject(WorkspaceService)

  selectedFile: WorkspaceFile | null = null;



ngOnInit(): void {

  this.socketService.connect();

  const workspaceId = this.route.snapshot.paramMap.get('id');


  this.listenForCodeUpdates();

  if (workspaceId) {
    this.socketService.onConnect(() => {
      this.socketService.joinWorkspace(workspaceId);
    });
  }

  this.getWorkspaceFiles();
}


currentCode = '';

onCodeChange(code: string) {
  this.currentCode = code;
}


  getWorkspaceFiles() {

    const workspaceId = this.route.snapshot.paramMap.get('id');

    if (!workspaceId) {
      return;
    }

    this.fileService.getWorkspaceFiles(workspaceId).subscribe({

      next: (res) => {
        this.files = res.data.files;
      },

      error: (err) => {
        console.error(err);
      }

    });
  }

 openCreateFileDialog() {

  const workspaceId = this.route.snapshot.paramMap.get('id');

  if (!workspaceId) {
    return;
  }

  const dialogRef = this.dialog.open(CreateFileDialog, {
    data: workspaceId
  });

  dialogRef.afterClosed().subscribe((result) => {

    if (result) {
      this.getWorkspaceFiles();
    }

  });
}


openFile(fileId: string) {
  this.fileService.getFileById(fileId).subscribe({
    next: (res) => {
      this.selectedFile = res.data;

      console.log('Selected file:', this.selectedFile);
    },
    error: (err) => {
      console.error('Failed to open file:', err);
    }
  });
}

// code save karnya sathi 


saveFile() {

  if (!this.selectedFile) {
    return;
  }

  const data = {
    content: this.currentCode
  };

  this.fileService.updateFile(
    this.selectedFile._id,
    data
  ).subscribe({

    next: (res) => {
      console.log('File saved successfully:', res);

      this.selectedFile!.content = this.currentCode;
    },

    error: (err) => {
      console.error('Failed to save file:', err);
    }

  });
}

deleteFile(fileId: string, event: Event) {

  event.stopPropagation();

  this.fileService.deleteFile(fileId).subscribe({
    next: (res) => {

      console.log('File deleted:', res);

      this.getWorkspaceFiles();

      if (this.selectedFile?._id === fileId) {
        this.selectedFile = null;
        this.currentCode = '';
      }

    },

    error: (err) => {
      console.error('Failed to delete file:', err);
    }
  });

}

renameFile(file: WorkspaceFile, event: Event) {

  event.stopPropagation();

  const newName = prompt('Enter new file name:', file.name);

  if (!newName || newName === file.name) {
    return;
  }

  this.fileService.renameFile(file._id, newName).subscribe({
    next: (res) => {

      console.log('File renamed:', res);

      this.getWorkspaceFiles();

      if (this.selectedFile?._id === file._id) {
        this.selectedFile.name = newName;
      }

    },

    error: (err) => {
      console.error('Failed to rename file:', err);
    }
  });

}


listenForCodeUpdates() {

  this.socketService.onCodeUpdated((data) => {

    console.log('🔥 Code updated from another user:', data);

  });

}


testAddMember() {

  const workspaceId = this.route.snapshot.paramMap.get('id');

  if (!workspaceId) {
    console.error('Workspace ID not found');
    return;
  }

  const username = prompt('Enter username to add:');

  if (!username) {
    return;
  }

  this.workspaceService.addMember(
    workspaceId,
    username
  ).subscribe({

    next: (res) => {
      console.log('✅ Member added:', res);
    },

    error: (err) => {
      console.error('❌ Failed to add member:', err);
    }

  });
}



}