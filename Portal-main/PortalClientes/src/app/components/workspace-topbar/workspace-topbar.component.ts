import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DocumentUploadComponent } from '../document-upload/document-upload.component';

@Component({
  selector: 'app-workspace-topbar',
  standalone: true,
  imports: [CommonModule, DocumentUploadComponent],
  templateUrl: './workspace-topbar.component.html',
  styleUrls: ['./workspace-topbar.component.css'],
})
export class WorkspaceTopbarComponent {
  @Input() title = '';
  @Input() action: 'crear' | 'editar' | 'eliminar' | 'buscar' = 'crear';
  @Input() documentUploadOpen = false;
  @Input() tipo: 'empresa' | 'centro' | 'proyecto' = 'empresa';
  @Input() clientes: any[] = [];
  @Input() centros: any[] = [];
  @Input() proyectos: any[] = [];
  @Input() selectedEmpresa = '';
  @Input() selectedCentro = '';
  @Input() selectedProyecto = '';
  @Input() documentos: any[] = [];
  @Input() uploadStatus: { type: 'ok' | 'error'; text: string } | undefined;
  @Output() actionChange = new EventEmitter<'crear' | 'editar' | 'eliminar' | 'buscar'>();
  @Output() documentToggle = new EventEmitter<void>();
  @Output() empresaChange = new EventEmitter<string>();
  @Output() centroChange = new EventEmitter<string>();
  @Output() proyectoChange = new EventEmitter<string>();
  @Output() archivoSeleccionado = new EventEmitter<Event>();
  @Output() descargar = new EventEmitter<string>();
  @Output() eliminar = new EventEmitter<string>();

  readonly actions: Array<{ id: 'crear' | 'editar' | 'eliminar' | 'buscar'; label: string }> = [
    { id: 'crear', label: 'Crear' },
    { id: 'editar', label: 'Editar' },
    { id: 'eliminar', label: 'Eliminar' },
    { id: 'buscar', label: 'Buscar' },
  ];

  get actionLabel() {
    return this.action;
  }
}
