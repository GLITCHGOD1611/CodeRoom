import { Component, inject, OnInit } from '@angular/core';
import { WorkspaceService } from '../../../workspace/services/workspace';
import { WorkspaceCard } from '../../../../shared/components/workspace-card/workspace-card';
import { Workspace } from '../../../workspace/models/workspace.model';



@Component({
  selector: 'app-dashboard',
  imports: [WorkspaceCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit{
  ngOnInit(): void {
    
   this.getAllWorkspace()
  }

  workspaceService = inject(WorkspaceService)
 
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



}
