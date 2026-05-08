import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-workspace-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './workspace-topbar.component.html',
  styleUrls: ['./workspace-topbar.component.css'],
})
export class WorkspaceTopbarComponent {
  @Input() title = '';
  @Input() action: 'crear' | 'editar' | 'eliminar' | 'buscar' = 'crear';
  @Output() actionChange = new EventEmitter<'crear' | 'editar' | 'eliminar' | 'buscar'>();

  readonly actions: Array<{ id: 'crear' | 'editar' | 'eliminar' | 'buscar'; label: string }> = [
    { id: 'crear', label: 'Crear' },
    { id: 'editar', label: 'Editar' },
    { id: 'eliminar', label: 'Eliminar' },
    { id: 'buscar', label: 'Buscar' },
  ];
}
