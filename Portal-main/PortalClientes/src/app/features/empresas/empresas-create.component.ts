import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-empresas-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tab-head">
      <h2>Clientes</h2>
      <div class="actions">
        <button class="ghost" (click)="cancel()">Cancelar</button>
      </div>
    </div>

    <div class="status" *ngIf="statusText">{{ statusText }}</div>

    <form class="grid two" (ngSubmit)="save()">
      <label>
        <span>Razon social</span>
        <input [(ngModel)]="model.razon_social" name="razon_social" required />
      </label>

      <label>
        <span>RUT</span>
        <input [(ngModel)]="model.rut" name="rut" required />
      </label>

      <label>
        <span>Email</span>
        <input [(ngModel)]="model.email_contacto" name="email_contacto" />
      </label>

      <label>
        <span>Teléfono</span>
        <input [(ngModel)]="model.telefono" name="telefono" />
      </label>

      <label>
        <span>Calle</span>
        <input [(ngModel)]="model.direccion.calle" name="calle" />
      </label>

      <label>
        <span>Ciudad</span>
        <input [(ngModel)]="model.direccion.ciudad" name="ciudad" />
      </label>

      <label>
        <span>Región</span>
        <input [(ngModel)]="model.direccion.region" name="region" />
      </label>

      <label>
        <span>País</span>
        <input [(ngModel)]="model.direccion.pais" name="pais" />
      </label>

      <div class="form-actions">
        <button class="btn primary" type="submit">Guardar</button>
        <button class="btn" type="button" (click)="cancel()">Cancelar</button>
      </div>
    </form>
  `,
  styles: [
    `:host{display:block}
    .tab-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
    form{display:flex;flex-direction:column;gap:8px}
    label{display:flex;flex-direction:column}
    .form-actions{display:flex;gap:8px;margin-top:8px}
    .btn{padding:8px 12px;border-radius:8px}
    .primary{background:var(--accent,#2b6cb0);color:#fff;border:none}
    `,
  ],
})
export class EmpresasCreateComponent {
  @Output() saveEvent = new EventEmitter<any>();
  @Output() cancelEvent = new EventEmitter<void>();

  statusText = '';

  model: any = {
    razon_social: '',
    rut: '',
    email_contacto: '',
    telefono: '',
    direccion: { calle: '', ciudad: '', region: '', pais: 'Chile' },
  };

  save() {
    if (!this.model.razon_social || !this.model.rut) {
      this.statusText = 'Razon social y RUT requeridos';
      return;
    }

    this.saveEvent.emit(this.model);
  }

  cancel() {
    this.cancelEvent.emit();
  }
}
