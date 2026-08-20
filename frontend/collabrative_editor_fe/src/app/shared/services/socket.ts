import { inject, Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { envoironment } from '../../../environments/environment';
import { Storage } from '../../core/services/storage'

@Injectable({
  providedIn: 'root',
})
export class SocketService {

  private socket!: Socket;

  private storage = inject(Storage);

  connect() {

    const token = this.storage.getToken();

    if (!token) {
      console.error('No authentication token found');
      return;
    }

    this.socket = io(envoironment.socket_url, {
      auth: {
        token
      }
    });

    this.socket.on('connect', () => {
      console.log('🟢 Socket connected:', this.socket.id);
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔴 Socket connection error:', error.message);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🟡 Socket disconnected:', reason);
    });
  }

  joinWorkspace(workspaceId: string) {
    this.socket.emit('join-workspace', {
      workspaceId
    });
  }
  onConnect(callback: () => void) {
    this.socket.on('connect', callback);
  }

  sendCodeChange(workspaceId: string, fileId: string, content: string, version: number) {
    this.socket.emit('code-change', {
      workspaceId,
      fileId,
      content,
      version
    });
  }


  onCodeUpdated(callback: (data: {
  fileId: string;
  content: string;
  version: number;
  updatedBy: string;
  timestamp: Date;
}) => void) {

  this.socket.on('code-updated', callback);

}

}