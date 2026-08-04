import { Component } from '@angular/core';
import { input } from '@angular/core';
import { Workspace } from '../../../features/workspace/models/workspace.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-workspace-card',
  imports: [DatePipe],
  templateUrl: './workspace-card.html',
  styleUrl: './workspace-card.scss',
})
export class WorkspaceCard {
  workspace = input.required<Workspace>();

}
