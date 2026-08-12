import { Component, inject } from '@angular/core';
import { input , output} from '@angular/core';
import { Workspace } from '../../../features/workspace/models/workspace.model';
import { DatePipe } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';

@Component({
  selector: 'app-workspace-card',
  imports: [DatePipe,MatMenuModule],
  templateUrl: './workspace-card.html',
  styleUrl: './workspace-card.scss',
})
export class WorkspaceCard {
  workspace = input.required<Workspace>();
  edit = output<Workspace>();
  delete = output<string>();
  router = inject(Router);

  openWorkspace() {
  this.router.navigate(['/workspace', this.workspace()._id]);
}

  editWorkspace() {
  this.edit.emit(this.workspace());
}
deleteWorkspace() {
  this.delete.emit(this.workspace()._id);
}

}
