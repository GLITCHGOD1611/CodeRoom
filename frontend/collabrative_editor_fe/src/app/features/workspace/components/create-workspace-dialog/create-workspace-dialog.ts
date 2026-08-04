import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WorkspaceService } from '../../services/workspace';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-create-workspace-dialog',
  imports: [FormsModule],
  templateUrl: './create-workspace-dialog.html',
  styleUrl: './create-workspace-dialog.scss',
})
export class CreateWorkspaceDialog {
  workspace = {
  name: '',
  description: ''
};
loading = false;

workspaceservice = inject(WorkspaceService)
dialogRef = inject(MatDialogRef<CreateWorkspaceDialog>);
toastr = inject(ToastrService);

createWorkspace() {
 this.workspaceservice.createWorkspace(this.workspace).subscribe({
  next : (res) =>{
   this.toastr.success(
  'Workspace created successfully!',
  'Success'
);
    this.dialogRef.close(true);
  },
  error : (err )=>{
    console.error(err)
  }
 })
  
}

}
