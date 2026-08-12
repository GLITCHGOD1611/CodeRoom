import { Component, inject, OnInit } from '@angular/core';
import { WorkspaceService } from '../../../workspace/services/workspace';
import { WorkspaceCard } from '../../../../shared/components/workspace-card/workspace-card';
import { Workspace } from '../../../workspace/models/workspace.model';
import { CreateWorkspaceDialog } from '../../../workspace/components/create-workspace-dialog/create-workspace-dialog';
import { MatDialog } from '@angular/material/dialog';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ConfirmDeleteDialog } from '../../../workspace/components/confirm-delete-dialog/confirm-delete-dialog/confirm-delete-dialog';


@Component({
  selector: 'app-dashboard',
  imports: [WorkspaceCard,ConfirmDeleteDialog ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit{
 
  ngOnInit(): void {
    
   this.getAllWorkspace()
  }

  workspaceService = inject(WorkspaceService);
  dialog = inject(MatDialog);

  openCreateWorkspaceDialog() {
const dialogRef = this.dialog.open(CreateWorkspaceDialog, {
  panelClass: 'glass-dialog'
});
 dialogRef.afterClosed().subscribe((result) => {
  console.log(result);
  if (result) {
  
  this.getAllWorkspace();
}
});

}
 
 workspaces: Workspace[] = [];

 getAllWorkspace()
 {
  this.workspaceService.getAllWorkspaces().subscribe({
    next : (res) =>{
        console.log(res)
      this.workspaces = res.workspaces;
    
    },
    error : (err) =>{

    }
    

    
  })
 }

openEditWorkspaceDialog(workspace: Workspace) {

  const dialogRef = this.dialog.open(CreateWorkspaceDialog, {
    data: workspace
  });

  dialogRef.afterClosed().subscribe((result) => {

    if (result) {
      this.getAllWorkspace();
    }

  });
}


deleteWorkspace(id: string) {

  const dialogRef = this.dialog.open(ConfirmDeleteDialog);

  dialogRef.afterClosed().subscribe((result) => {

    if (result) {
      this.workspaceService.deleteWorkspace(id).subscribe({
    next : (res)=>{
      this.getAllWorkspace();
    },
    error : (err)=>{

    }
  })
    }

  });
}


}
