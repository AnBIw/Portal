import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  readonly apiBase = 'http://localhost:3000/api/v1';

  loginForm = { email: '', password: '' };
  authUser: { id: string; email: string; rol: string } | null = null;
  token = '';

  activeTab: 'clientes' | 'centros' | 'proyectos' | 'usuarios' = 'clientes';

  clienteForm = {
    razon_social: '',
    rut: '',
    email_contacto: '',
    telefono: '',
    direccion: { calle: '', ciudad: '', region: '', pais: 'Chile' },
  };
  clientes: any[] = [];

  centroForm = {
    cliente_id: '',
    codigo: '',
    nombre: '',
    descripcion: '',
  };
  centros: any[] = [];

  proyectoForm = {
    cliente_id: '',
    centro_costo_id: '',
    codigo: '',
    nombre: '',
    descripcion: '',
    estado: 'borrador',
    fecha_inicio: '',
    fecha_fin: '',
  };
  proyectoLookupId = '';
  proyectoEncontrado: any = null;
  proyectos: any[] = [];

  usuarioForm = {
    cliente_id: '',
    nombre: '',
    email: '',
    password: '',
    rol: 'usuario',
  };
  usuarios: any[] = [];

  permisoForm = {
    usuario_id: '',
    centro_costo_id: '',
    tipo: 'ver',
  };

  status: {
    login: { type: 'ok' | 'error'; text: string } | null;
    clientes: { type: 'ok' | 'error'; text: string } | null;
    centros: { type: 'ok' | 'error'; text: string } | null;
    proyectos: { type: 'ok' | 'error'; text: string } | null;
    usuarios: { type: 'ok' | 'error'; text: string } | null;
    permisos: { type: 'ok' | 'error'; text: string } | null;
  } = {
    login: null,
    clientes: null,
    centros: null,
    proyectos: null,
    usuarios: null,
    permisos: null,
  };

  constructor(private http: HttpClient) {
    // No authentication for DB testing: token and user are not loaded from storage
  }

  ngOnInit() {
    // Always load DB data for testing without auth
    this.loadAll();
  }

  setTab(tab: 'clientes' | 'centros' | 'proyectos' | 'usuarios') {
    this.activeTab = tab;
    this.clearStatus();
  }

  get isLoggedIn() {
    return true; // always true for testing UI
  }

  private headers() {
    // No auth header while testing DB
    return new HttpHeaders();
  }

  private setStatus(
    section: 'login' | 'clientes' | 'centros' | 'proyectos' | 'usuarios' | 'permisos',
    type: 'ok' | 'error',
    text: string,
  ) {
    this.status[section] = { type, text };
  }

  private clearStatus() {
    this.status = {
      login: null,
      clientes: null,
      centros: null,
      proyectos: null,
      usuarios: null,
      permisos: null,
    };
  }

  private optionLabel(nombre: string | undefined, id: string | undefined) {
    return `${nombre || 'Sin nombre'} - ${id || 'Sin ID'}`;
  }

  clienteOptionLabel(cliente: any) {
    return this.optionLabel(cliente?.razon_social || cliente?.nombre, cliente?._id);
  }

  centroOptionLabel(centro: any) {
    return this.optionLabel(centro?.nombre || centro?.codigo, centro?._id);
  }

  proyectoOptionLabel(proyecto: any) {
    return this.optionLabel(proyecto?.nombre || proyecto?.codigo, proyecto?._id);
  }

  usuarioOptionLabel(usuario: any) {
    return this.optionLabel(usuario?.nombre || usuario?.email, usuario?._id);
  }

  login() {
    // Login removed for DB testing
    this.setStatus('login', 'ok', 'Autenticacion deshabilitada para pruebas');
    this.loadAll();
  }

  logout() {
    // No-op for testing
    this.clearStatus();
  }

  loadAll() {
    this.cargarClientes();
    this.cargarCentros();
    this.cargarUsuarios();
    this.cargarProyectos();
  }

  crearCliente() {
    this.http.post<any>(`${this.apiBase}/clientes`, this.clienteForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('clientes', 'ok', 'Cliente creado');
        this.clientes = [res, ...this.clientes];
        this.cargarClientes();
      },
      error: (err) => {
        this.setStatus('clientes', 'error', err?.error?.message || 'Error al crear cliente');
      },
    });
  }

  cargarClientes() {
    this.http.get<any>(`${this.apiBase}/clientes`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.clientes = res.data || res;
        this.setStatus('clientes', 'ok', 'Clientes cargados');
      },
      error: (err) => {
        this.setStatus('clientes', 'error', err?.error?.message || 'Error al cargar clientes');
      },
    });
  }

  crearCentro() {
    this.http.post<any>(`${this.apiBase}/centros-costos`, this.centroForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('centros', 'ok', 'Centro creado');
        this.centros = [res, ...this.centros];
        this.cargarCentros();
      },
      error: (err) => {
        this.setStatus('centros', 'error', err?.error?.message || 'Error al crear centro');
      },
    });
  }

  cargarCentros() {
    this.http.get<any>(`${this.apiBase}/centros-costos`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.centros = res.data || res;
        this.setStatus('centros', 'ok', 'Centros cargados');
      },
      error: (err) => {
        this.setStatus('centros', 'error', err?.error?.message || 'Error al cargar centros');
      },
    });
  }

  crearProyecto() {
    this.http.post<any>(`${this.apiBase}/proyectos`, this.proyectoForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('proyectos', 'ok', 'Proyecto creado');
        this.proyectoEncontrado = res;
        this.proyectos = [res, ...this.proyectos];
        this.cargarProyectos();
      },
      error: (err) => {
        this.setStatus('proyectos', 'error', err?.error?.message || 'Error al crear proyecto');
      },
    });
  }

  cargarProyectos() {
    this.http.get<any>(`${this.apiBase}/proyectos`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.proyectos = res.data || res;
        this.setStatus('proyectos', 'ok', 'Proyectos cargados');
      },
      error: (err) => {
        this.setStatus('proyectos', 'error', err?.error?.message || 'Error al cargar proyectos');
      },
    });
  }

  buscarProyecto() {
    if (!this.proyectoLookupId) return;
    this.http.get<any>(`${this.apiBase}/proyectos/${this.proyectoLookupId}`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.proyectoEncontrado = res;
        this.setStatus('proyectos', 'ok', 'Proyecto encontrado');
      },
      error: (err) => {
        this.setStatus('proyectos', 'error', err?.error?.message || 'Error al buscar proyecto');
      },
    });
  }

  crearUsuario() {
    this.http.post<any>(`${this.apiBase}/usuarios`, this.usuarioForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('usuarios', 'ok', 'Usuario creado');
        this.usuarios = [res, ...this.usuarios];
        this.cargarUsuarios();
      },
      error: (err) => {
        this.setStatus('usuarios', 'error', err?.error?.message || 'Error al crear usuario');
      },
    });
  }

  cargarUsuarios() {
    this.http.get<any>(`${this.apiBase}/usuarios`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.usuarios = res.data || res;
        this.setStatus('usuarios', 'ok', 'Usuarios cargados');
      },
      error: (err) => {
        this.setStatus('usuarios', 'error', err?.error?.message || 'Error al cargar usuarios');
      },
    });
  }

  asignarPermiso() {
    this.http.post<any>(`${this.apiBase}/permisos`, this.permisoForm, { headers: this.headers() }).subscribe({
      next: () => {
        this.setStatus('permisos', 'ok', 'Permiso asignado');
      },
      error: (err) => {
        this.setStatus('permisos', 'error', err?.error?.message || 'Error al asignar permiso');
      },
    });
  }
}
