import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  input,
  output,
  OnChanges,
  SimpleChanges
} from '@angular/core';


import * as monaco from 'monaco-editor';

@Component({
  selector: 'app-code-editor',
  imports: [],
  templateUrl: './code-editor.html',
  styleUrl: './code-editor.scss',
})
export class CodeEditor implements AfterViewInit , OnChanges  {

  @ViewChild('editorContainer', { static: true })
  editorContainer!: ElementRef;
  fileContent = input<string>('');
  editor!: monaco.editor.IStandaloneCodeEditor;
  codeChange = output<string>();

  ngAfterViewInit(): void {

    this.editor = monaco.editor.create(
      this.editorContainer.nativeElement,
      {
        value: this.fileContent(),
        language: 'javascript',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: {
          enabled: true
        }
      }
    );

     this.editor.onDidChangeModelContent(() => {
  this.codeChange.emit(this.editor.getValue());
});

  }

  ngOnChanges(changes: SimpleChanges): void {

  if (changes['fileContent'] && this.editor) {
    this.editor.setValue(this.fileContent());
  }

}


}