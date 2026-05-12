import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-document-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './document-upload.component.html',
  styleUrls: ['./document-upload.component.css'],
})
export class DocumentUploadComponent {
  @Input() tipo: 'empresa' | 'centro' | 'proyecto' = 'empresa';
  @Input() clientes: any[] = [];
  @Input() centros: any[] = [];
  @Input() proyectos: any[] = [];
  @Input() selectedEmpresa = '';
  @Input() selectedCentro = '';
  @Input() selectedProyecto = '';
  @Input() documentos: any[] = [];
  @Input() uploadStatus: { type: 'ok' | 'error'; text: string } | undefined;

  @Output() empresaChange = new EventEmitter<string>();
  @Output() centroChange = new EventEmitter<string>();
  @Output() proyectoChange = new EventEmitter<string>();

  @Output() archivoSeleccionado = new EventEmitter<Event>();
  @Output() descargar = new EventEmitter<string>();
  @Output() eliminar = new EventEmitter<string>();
}
