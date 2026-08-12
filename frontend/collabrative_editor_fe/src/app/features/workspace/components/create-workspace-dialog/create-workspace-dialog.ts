import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WorkspaceService } from '../../services/workspace';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { Workspace } from '../../models/workspace.model';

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

  // Data comes from Dashboard when editing
  data = inject(MAT_DIALOG_DATA, { optional: true }) as Workspace | null;

  // false = Create, true = Edit
  isEditMode = false;

  loading = false;

  workspaceservice = inject(WorkspaceService);
  dialogRef = inject(MatDialogRef<CreateWorkspaceDialog>);
  toastr = inject(ToastrService);

  constructor() {

    // If data exists, we are editing
    if (this.data) {
      this.isEditMode = true;

      this.workspace.name = this.data.name;
      this.workspace.description = this.data.description;
    }
  }

  createWorkspace(form: any) {

    // Stop if form is invalid
    if (form.invalid) {
      return;
    }

    this.loading = true;

    // EDIT
    if (this.isEditMode) {

      this.workspaceservice
        .updateWorkspace(this.data!._id, this.workspace)
        .subscribe({

          next: (res) => {

            this.toastr.success(
              'Workspace updated successfully!',
              'Success'
            );

            this.dialogRef.close(true);
          },

          error: (err) => {

            console.error(err);

            this.loading = false;

            this.toastr.error(
              'Failed to update workspace',
              'Error'
            );
          }
        });

    }

    // CREATE
    else {

      this.workspaceservice
        .createWorkspace(this.workspace)
        .subscribe({

          next: (res) => {

            this.toastr.success(
              'Workspace created successfully!',
              'Success'
            );

            this.dialogRef.close(true);
          },

          error: (err) => {

            console.error(err);

            this.loading = false;

            this.toastr.error(
              'Failed to create workspace',
              'Error'
            );
          }
        });
    }
  }
}