import { Component } from '@angular/core';
import { input , output} from '@angular/core';
import { Workspace } from '../../../features/workspace/models/workspace.model';
import { DatePipe } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-workspace-card',
  imports: [DatePipe,MatMenuModule],
  templateUrl: './workspace-card.html',
  styleUrl: './workspace-card.scss',
})
export class WorkspaceCard {
  workspace = input.required<Workspace>();
  edit = output<Workspace>();

  editWorkspace() {
  this.edit.emit(this.workspace());
}

}
