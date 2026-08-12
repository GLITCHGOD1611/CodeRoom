import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FileService } from '../../services/file-service';
import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

@Component({
  selector: 'app-create-file-dialog',
  imports: [FormsModule],
  templateUrl: './create-file-dialog.html',
  styleUrl: './create-file-dialog.scss',
})
export class CreateFileDialog {
fileService = inject(FileService);
  workspaceId = inject(MAT_DIALOG_DATA) as string;

  dialogRef = inject(MatDialogRef<CreateFileDialog>);

  file = {
    name: '',
    language: 'javascript',
    content: ''
  };

  createFile() {
  this.fileService.createFile(this.workspaceId, this.file).subscribe({
    next: (res) => {
      console.log('File created successfully', res);
      this.dialogRef.close(true);
    },
    error: (err) => {
      console.error('Failed to create file', err);
    }
  });
}

}