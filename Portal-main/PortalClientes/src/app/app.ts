import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ItemListComponent } from './components/item-list/item-list.component';
import { WorkspaceTopbarComponent } from './components/workspace-topbar/workspace-topbar.component';
import { SummaryCardComponent } from './components/summary-card/summary-card.component';
import { EmpresasCreateComponent } from './features/empresas/empresas-create.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, ItemListComponent, WorkspaceTopbarComponent, SummaryCardComponent, EmpresasCreateComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  readonly apiBase = 'http://localhost:3000/api/v1';

  loginForm = { email: '', password: '' };
  authUser: { id: string; email: string; rol: string } | null = null;
  token = '';

  activeTab: 'clientes' | 'centros' | 'proyectos' | 'usuarios' | 'resumen' = 'clientes';
  workspaceAction: 'crear' | 'editar' | 'eliminar' | 'buscar' = 'crear';
  documentUploadOpen = false;

  clienteForm = {
    razon_social: '',
    rut: '',
    email_contacto: '',
    telefono: '',
    direccion: { calle: '', ciudad: '', region: '', pais: 'Chile' },
  };
  clientes: any[] = [];
  clienteLookupId = '';
  clienteEditId = '';
  clienteEliminarId = '';
  clienteEncontrado: any = null;

  centroForm = {
    cliente_id: '',
    codigo: '',
    nombre: '',
    descripcion: '',
    ubicacion_direccion: '',
    ubicacion_ciudad: '',
    ubicacion_region: '',
    ubicacion_pais: 'Chile',
  };
  centros: any[] = [];
  centroLookupId = '';
  centroEditId = '';
  centroEliminarId = '';
  centroEncontrado: any = null;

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
  proyectoEditId = '';
  proyectoEliminarId = '';

  usuarioForm = {
    cliente_id: '',
    nombre: '',
    email: '',
    password: '',
    rol: 'usuario',
    permiso_acceso: 'ver',
  };
  usuarios: any[] = [];
  usuarioLookupId = '';
  usuarioEditId = '';
  usuarioEliminarId = '';
  usuarioEncontrado: any = null;

  usuarioPermisoInicial = {
    centro_costo_id: '',
    tipo: 'ver',
  };
  usuarioWorkspaceSubAction: 'general' | 'asignar-permiso' = 'general';

  permisoForm = {
    usuario_id: '',
    centro_costo_id: '',
    tipo: 'ver',
  };
  permisosSeleccionados: any[] = [];
  permisoSeleccionadoUsuario = '';
  permisoSeleccionadoCentro = '';

  documentosEmpresa: any[] = [];
  documentosCentro: any[] = [];
  documentosProyecto: any[] = [];

  centroUploadSeleccionado = '';
  proyectoUploadSeleccionado = '';
  proyectoUploadCentroSeleccionado = '';

  empresaUploadSeleccionada = '';
  centroEmpresaUploadSeleccionada = '';
  proyectoEmpresaUploadSeleccionada = '';

  uploadStatus: {
    empresa?: { type: 'ok' | 'error'; text: string };
    centro?: { type: 'ok' | 'error'; text: string };
    proyecto?: { type: 'ok' | 'error'; text: string };
  } = {};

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

  setTab(tab: 'clientes' | 'centros' | 'proyectos' | 'usuarios' | 'resumen') {
    this.activeTab = tab;
    this.workspaceAction = tab === 'resumen' ? 'buscar' : 'crear';
    this.documentUploadOpen = false;
    this.clearStatus();
  }

  setWorkspaceAction(action: 'crear' | 'editar' | 'eliminar' | 'buscar') {
    this.workspaceAction = action;
    this.documentUploadOpen = false;
  }

  toggleDocumentUpload() {
    this.documentUploadOpen = !this.documentUploadOpen;
  }

  isWorkspaceAction(action: 'crear' | 'editar' | 'eliminar' | 'buscar') {
    return this.workspaceAction === action;
  }

  get activeTabLabel() {
    const labels = {
      clientes: 'Empresa',
      centros: 'Centros de costos',
      proyectos: 'Proyectos',
      usuarios: 'Usuarios',
      resumen: 'Resumen general',
    } as const;

    return labels[this.activeTab];
  }

  get workspaceActionLabel() {
    const labels = {
      crear: 'Crear',
      editar: 'Editar',
      eliminar: 'Eliminar',
      buscar: 'Buscar',
    } as const;

    return labels[this.workspaceAction];
  }

  get showSummaryWorkspace() {
    return this.activeTab === 'resumen';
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

  private assignClienteForm(cliente: any) {
    this.clienteForm = {
      razon_social: cliente?.razon_social || '',
      rut: cliente?.rut || '',
      email_contacto: cliente?.email_contacto || '',
      telefono: cliente?.telefono || '',
      direccion: {
        calle: cliente?.direccion?.calle || '',
        ciudad: cliente?.direccion?.ciudad || '',
        region: cliente?.direccion?.region || '',
        pais: cliente?.direccion?.pais || 'Chile',
      },
    };
  }

  private assignCentroForm(centro: any) {
    this.centroForm = {
      cliente_id: centro?.cliente_id?._id || centro?.cliente_id || '',
      codigo: centro?.codigo || '',
      nombre: centro?.nombre || '',
      descripcion: centro?.descripcion || '',
      ubicacion_direccion: centro?.ubicacion_direccion || '',
      ubicacion_ciudad: centro?.ubicacion_ciudad || '',
      ubicacion_region: centro?.ubicacion_region || '',
      ubicacion_pais: centro?.ubicacion_pais || 'Chile',
    };
  }

  private assignProyectoForm(proyecto: any) {
    this.proyectoForm = {
      cliente_id: proyecto?.cliente_id?._id || proyecto?.cliente_id || '',
      centro_costo_id: proyecto?.centro_costo_id?._id || proyecto?.centro_costo_id || '',
      codigo: proyecto?.codigo || '',
      nombre: proyecto?.nombre || '',
      descripcion: proyecto?.descripcion || '',
      estado: proyecto?.estado || 'borrador',
      fecha_inicio: proyecto?.fecha_inicio || '',
      fecha_fin: proyecto?.fecha_fin || '',
    };
  }

  private assignUsuarioForm(usuario: any) {
    this.usuarioForm = {
      cliente_id: usuario?.cliente_id?._id || usuario?.cliente_id || '',
      nombre: usuario?.nombre || '',
      email: usuario?.email || '',
      password: '',
      rol: usuario?.rol || 'usuario',
      permiso_acceso: usuario?.permiso_acceso || 'ver',
    };
    this.usuarioPermisoInicial = {
      centro_costo_id: usuario?.permisos?.[0]?.centro_costo_id?._id || usuario?.permisos?.[0]?.centro_costo_id || '',
      tipo: usuario?.permisos?.[0]?.tipo || usuario?.permiso_acceso || 'ver',
    };
  }

  buscarCliente() {
    if (!this.clienteLookupId) return;
    this.http.get<any>(`${this.apiBase}/clientes/${this.clienteLookupId}`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.clienteEncontrado = res;
        this.clienteEditId = res?._id || this.clienteLookupId;
        this.assignClienteForm(res);
        this.setStatus('clientes', 'ok', 'Empresa cargada');
      },
      error: (err) => {
        this.setStatus('clientes', 'error', err?.error?.message || 'Error al buscar empresa');
      },
    });
  }

  actualizarCliente() {
    if (!this.clienteEditId) return;
    this.http.put<any>(`${this.apiBase}/clientes/${this.clienteEditId}`, this.clienteForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('clientes', 'ok', 'Empresa actualizada');
        this.clienteEncontrado = res;
        this.cargarClientes();
      },
      error: (err) => {
        this.setStatus('clientes', 'error', err?.error?.message || 'Error al actualizar empresa');
      },
    });
  }

  eliminarClienteSeleccionado() {
    if (!this.clienteEliminarId) return;
    this.http.delete<any>(`${this.apiBase}/clientes/${this.clienteEliminarId}`, { headers: this.headers() }).subscribe({
      next: () => {
        this.setStatus('clientes', 'ok', 'Empresa eliminada');
        this.clienteEliminarId = '';
        this.cargarClientes();
      },
      error: (err) => {
        this.setStatus('clientes', 'error', err?.error?.message || 'Error al eliminar empresa');
      },
    });
  }

  buscarCentro() {
    if (!this.centroLookupId) return;
    this.http.get<any>(`${this.apiBase}/centros-costos/${this.centroLookupId}`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.centroEncontrado = res;
        this.centroEditId = res?._id || this.centroLookupId;
        this.assignCentroForm(res);
        this.setStatus('centros', 'ok', 'Centro cargado');
      },
      error: (err) => {
        this.setStatus('centros', 'error', err?.error?.message || 'Error al buscar centro');
      },
    });
  }

  actualizarCentro() {
    if (!this.centroEditId) return;
    this.http.put<any>(`${this.apiBase}/centros-costos/${this.centroEditId}`, this.centroForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('centros', 'ok', 'Centro actualizado');
        this.centroEncontrado = res;
        this.cargarCentros();
      },
      error: (err) => {
        this.setStatus('centros', 'error', err?.error?.message || 'Error al actualizar centro');
      },
    });
  }

  eliminarCentroSeleccionado() {
    if (!this.centroEliminarId) return;
    this.http.delete<any>(`${this.apiBase}/centros-costos/${this.centroEliminarId}`, { headers: this.headers() }).subscribe({
      next: () => {
        this.setStatus('centros', 'ok', 'Centro eliminado');
        this.centroEliminarId = '';
        this.cargarCentros();
      },
      error: (err) => {
        this.setStatus('centros', 'error', err?.error?.message || 'Error al eliminar centro');
      },
    });
  }

  buscarProyectoPorId() {
    this.buscarProyecto();
    this.proyectoEditId = this.proyectoLookupId;
  }

  actualizarProyecto() {
    if (!this.proyectoEditId) return;
    this.http.put<any>(`${this.apiBase}/proyectos/${this.proyectoEditId}`, this.proyectoForm, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('proyectos', 'ok', 'Proyecto actualizado');
        this.proyectoEncontrado = res;
        this.cargarProyectos();
      },
      error: (err) => {
        this.setStatus('proyectos', 'error', err?.error?.message || 'Error al actualizar proyecto');
      },
    });
  }

  eliminarProyectoSeleccionado() {
    if (!this.proyectoEliminarId) return;
    this.http.delete<any>(`${this.apiBase}/proyectos/${this.proyectoEliminarId}`, { headers: this.headers() }).subscribe({
      next: () => {
        this.setStatus('proyectos', 'ok', 'Proyecto eliminado');
        this.proyectoEliminarId = '';
        this.cargarProyectos();
      },
      error: (err) => {
        this.setStatus('proyectos', 'error', err?.error?.message || 'Error al eliminar proyecto');
      },
    });
  }

  buscarUsuario() {
    if (!this.usuarioLookupId) return;
    this.http.get<any>(`${this.apiBase}/usuarios/${this.usuarioLookupId}`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.usuarioEncontrado = res;
        this.usuarioEditId = res?._id || this.usuarioLookupId;
        this.assignUsuarioForm(res);
        this.setStatus('usuarios', 'ok', 'Usuario cargado');
      },
      error: (err) => {
        this.setStatus('usuarios', 'error', err?.error?.message || 'Error al buscar usuario');
      },
    });
  }

  actualizarUsuario() {
    if (!this.usuarioEditId) return;
    const payload = {
      nombre: this.usuarioForm.nombre,
      email: this.usuarioForm.email,
      rol: this.usuarioForm.rol,
      permiso_acceso: this.usuarioForm.permiso_acceso,
    };

    this.http.put<any>(`${this.apiBase}/usuarios/${this.usuarioEditId}`, payload, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('usuarios', 'ok', 'Usuario actualizado');
        this.usuarioEncontrado = res;
        this.cargarUsuarios();
      },
      error: (err) => {
        this.setStatus('usuarios', 'error', err?.error?.message || 'Error al actualizar usuario');
      },
    });
  }

  eliminarUsuarioSeleccionado() {
    if (!this.usuarioEliminarId) return;
    this.http.delete<any>(`${this.apiBase}/usuarios/${this.usuarioEliminarId}`, { headers: this.headers() }).subscribe({
      next: () => {
        this.setStatus('usuarios', 'ok', 'Usuario eliminado');
        this.usuarioEliminarId = '';
        this.cargarUsuarios();
      },
      error: (err) => {
        this.setStatus('usuarios', 'error', err?.error?.message || 'Error al eliminar usuario');
      },
    });
  }

    getNombreEmpresa(empresaId: string): string {
      const empresa = this.clientes.find(c => c._id === empresaId);
      return empresa?.razon_social || '';
    }

    getNombreCentro(centroId: string): string {
      const centro = this.centros.find(c => c._id === centroId);
      return centro?.nombre || '';
    }

    getNombreProyecto(proyectoId: string): string {
      const proyecto = this.proyectos.find(p => p._id === proyectoId);
      return proyecto?.nombre || '';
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

  onFeatureCreate(payload: any) {
    // assign payload to clienteForm and reuse crearCliente
    this.clienteForm = { ...payload };
    this.crearCliente();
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
        this.proyectoEditId = res?._id || this.proyectoLookupId;
        this.assignProyectoForm(res);
        this.setStatus('proyectos', 'ok', 'Proyecto encontrado');
      },
      error: (err) => {
        this.setStatus('proyectos', 'error', err?.error?.message || 'Error al buscar proyecto');
      },
    });
  }

  onClienteEditSelectionChange(clienteId: string) {
    this.clienteLookupId = clienteId;
    if (!clienteId) {
      this.clienteEditId = '';
      this.clienteEncontrado = null;
      return;
    }

    const cliente = this.clientes.find((item) => item?._id === clienteId);
    if (cliente) {
      this.clienteEncontrado = cliente;
      this.clienteEditId = clienteId;
      this.assignClienteForm(cliente);
      this.setStatus('clientes', 'ok', 'Empresa cargada desde selector');
      return;
    }

    this.buscarCliente();
  }

  onCentroEditSelectionChange(centroId: string) {
    this.centroLookupId = centroId;
    if (!centroId) {
      this.centroEditId = '';
      this.centroEncontrado = null;
      return;
    }

    const centro = this.centros.find((item) => item?._id === centroId);
    if (centro) {
      this.centroEncontrado = centro;
      this.centroEditId = centroId;
      this.assignCentroForm(centro);
      this.setStatus('centros', 'ok', 'Centro cargado desde selector');
      return;
    }

    this.buscarCentro();
  }

  onProyectoEditSelectionChange(proyectoId: string) {
    this.proyectoLookupId = proyectoId;
    if (!proyectoId) {
      this.proyectoEditId = '';
      this.proyectoEncontrado = null;
      return;
    }

    const proyecto = this.proyectos.find((item) => item?._id === proyectoId);
    if (proyecto) {
      this.proyectoEncontrado = proyecto;
      this.proyectoEditId = proyectoId;
      this.assignProyectoForm(proyecto);
      this.setStatus('proyectos', 'ok', 'Proyecto cargado desde selector');
      return;
    }

    this.buscarProyecto();
  }

  onUsuarioEditSelectionChange(usuarioId: string) {
    this.usuarioLookupId = usuarioId;
    if (!usuarioId) {
      this.usuarioEditId = '';
      this.usuarioEncontrado = null;
      return;
    }

    const usuario = this.usuarios.find((item) => item?._id === usuarioId);
    if (usuario) {
      this.usuarioEncontrado = usuario;
      this.usuarioEditId = usuarioId;
      this.assignUsuarioForm(usuario);
      this.usuarioWorkspaceSubAction = 'general';
      this.setStatus('usuarios', 'ok', 'Usuario cargado desde selector');
      return;
    }

    this.buscarUsuario();
  }

  crearUsuario() {
    const permisoPorDefecto = this.usuarioForm.rol === 'admin_cliente' ? 'editar' : 'ver';
    this.usuarioForm.permiso_acceso = permisoPorDefecto;

    const permisos = this.usuarioPermisoInicial.centro_costo_id
      ? [{
          centro_costo_id: this.usuarioPermisoInicial.centro_costo_id,
          tipo: this.usuarioPermisoInicial.tipo || permisoPorDefecto,
        }]
      : [];

    const payload = {
      ...this.usuarioForm,
      permisos,
    };

    this.http.post<any>(`${this.apiBase}/usuarios`, payload, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.setStatus('usuarios', 'ok', 'Usuario creado');
        this.usuarios = [res, ...this.usuarios];
        this.usuarioPermisoInicial = { centro_costo_id: '', tipo: 'ver' };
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
        this.cargarPermisosSeleccionados();
      },
      error: (err) => {
        this.setStatus('permisos', 'error', err?.error?.message || 'Error al asignar permiso');
      },
    });
  }

  onUsuarioRolChange(rol: string) {
    this.usuarioForm.rol = rol;
    this.usuarioForm.permiso_acceso = rol === 'admin_cliente' ? 'editar' : 'ver';
    this.usuarioPermisoInicial.tipo = this.usuarioForm.permiso_acceso;
  }

  cargarPermisosSeleccionados() {
    const usuarioId = this.permisoForm.usuario_id || this.permisoSeleccionadoUsuario;
    const centroId = this.permisoForm.centro_costo_id || this.permisoSeleccionadoCentro;

    if (!usuarioId && !centroId) {
      this.permisosSeleccionados = [];
      return;
    }

    const endpoint = usuarioId
      ? `${this.apiBase}/permisos/usuario/${usuarioId}`
      : `${this.apiBase}/permisos/centro/${centroId}`;

    this.http.get<any>(endpoint, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.permisosSeleccionados = res;
        this.syncPermisoFormFromSelection(res);
      },
      error: () => {
        this.permisosSeleccionados = [];
      },
    });
  }

  onPermisoFormChange() {
    this.permisoSeleccionadoUsuario = this.permisoForm.usuario_id;
    this.permisoSeleccionadoCentro = this.permisoForm.centro_costo_id;
    this.cargarPermisosSeleccionados();
  }

  private syncPermisoFormFromSelection(permisos: any[]) {
    const match = permisos.find((permiso) => {
      const usuarioId = permiso.usuario_id?._id || permiso.usuario_id;
      const centroId = permiso.centro_costo_id?._id || permiso.centro_costo_id;
      return usuarioId === this.permisoForm.usuario_id && centroId === this.permisoForm.centro_costo_id;
    });

    if (match?.tipo) {
      this.permisoForm.tipo = match.tipo;
    }
  }

  onArchivoSeleccionado(event: Event, tipo: 'empresa' | 'centro' | 'proyecto') {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (file.type !== 'application/pdf') {
      this.uploadStatus[tipo] = { type: 'error', text: 'Solo se permiten archivos PDF' };
      return;
    }

    // Determine cliente_id based on context
    let clienteId = '';
    let centroId = '';
    let proyectoId = '';

    if (tipo === 'empresa') {
      // For company documents, we need to have a client selected from the list
      if (!this.empresaUploadSeleccionada) {
        this.uploadStatus[tipo] = { type: 'error', text: 'Selecciona una empresa destino' };
        return;
      }
      clienteId = this.empresaUploadSeleccionada;
    } else if (tipo === 'centro') {
      // Prefer explicit empresa selector in upload area, fallback to form cliente selection
      clienteId = this.centroEmpresaUploadSeleccionada || this.centroForm.cliente_id;
      centroId = this.centroUploadSeleccionado;
      
      if (!clienteId) {
        this.uploadStatus[tipo] = { type: 'error', text: 'Selecciona un cliente primero' };
        return;
      }
      
      if (!centroId) {
        this.uploadStatus[tipo] = { type: 'error', text: 'Selecciona un centro de costos destino' };
        return;
      }
    } else if (tipo === 'proyecto') {
      clienteId = this.proyectoEmpresaUploadSeleccionada || this.proyectoForm.cliente_id;
      centroId = this.proyectoUploadCentroSeleccionado;
      proyectoId = this.proyectoUploadSeleccionado;
      
      if (!clienteId || !centroId) {
        this.uploadStatus[tipo] = { type: 'error', text: 'Selecciona cliente y centro primero' };
        return;
      }
      
      if (!proyectoId) {
        this.uploadStatus[tipo] = { type: 'error', text: 'Selecciona un proyecto destino' };
        return;
      }
    }

    const formData = new FormData();
    formData.append('archivo', file);
    formData.append('cliente_id', clienteId);
    formData.append('tipo', tipo);
    
    // Append nombres para la estructura de carpetas
    if (clienteId) {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      if (nombreEmpresa) formData.append('empresa_nombre', nombreEmpresa);
    }
    if (centroId) {
      const nombreCentro = this.getNombreCentro(centroId);
      if (nombreCentro) formData.append('centro_nombre', nombreCentro);
      formData.append('centro_id', centroId);
    }
    if (proyectoId) {
      const nombreProyecto = this.getNombreProyecto(proyectoId);
      if (nombreProyecto) formData.append('proyecto_nombre', nombreProyecto);
      formData.append('proyecto_id', proyectoId);
    }

    this.http.post<any>(`${this.apiBase}/documentos/upload`, formData, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.uploadStatus[tipo] = { type: 'ok', text: `${file.name} cargado exitosamente` };
        this.cargarDocumentos(tipo, clienteId, centroId, proyectoId);
      },
      error: (err) => {
        this.uploadStatus[tipo] = { type: 'error', text: err?.error?.message || 'Error al cargar archivo' };
      },
    });

    // Reset file input
    input.value = '';
  }

  cargarDocumentos(
    tipo: 'empresa' | 'centro' | 'proyecto',
    clienteId: string,
    centroId?: string,
    proyectoId?: string,
  ) {
    let params = `?tipo=${tipo}`;
    
    if (tipo === 'empresa') {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      params += `&empresa_nombre=${encodeURIComponent(nombreEmpresa)}`;
    } else if (tipo === 'centro') {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      const nombreCentro = this.getNombreCentro(centroId || '');
      params += `&empresa_nombre=${encodeURIComponent(nombreEmpresa)}&centro_nombre=${encodeURIComponent(nombreCentro)}`;
    } else if (tipo === 'proyecto') {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      const nombreCentro = this.getNombreCentro(centroId || '');
      const nombreProyecto = this.getNombreProyecto(proyectoId || '');
      params += `&empresa_nombre=${encodeURIComponent(nombreEmpresa)}&centro_nombre=${encodeURIComponent(nombreCentro)}&proyecto_nombre=${encodeURIComponent(nombreProyecto)}`;
    }

    this.http.get<any>(`${this.apiBase}/documentos/listar${params}`, { headers: this.headers() }).subscribe({
      next: (res) => {
        if (tipo === 'empresa') this.documentosEmpresa = res;
        else if (tipo === 'centro') this.documentosCentro = res;
        else this.documentosProyecto = res;
      },
      error: (err) => {
        console.error('Error cargando documentos:', err);
      },
    });
  }

  descargarDocumento(url: string) {
    window.open(url, '_blank');
  }

  eliminarDocumento(filename: string, tipo: 'empresa' | 'centro' | 'proyecto') {
    // Determine cliente_id and centroId based on context
    let clienteId = '';
    let centroId = '';
    let proyectoId = '';

    if (tipo === 'empresa') {
      clienteId = this.empresaUploadSeleccionada;
    } else if (tipo === 'centro') {
      clienteId = this.centroForm.cliente_id;
      centroId = this.centroUploadSeleccionado;
    } else if (tipo === 'proyecto') {
      clienteId = this.proyectoForm.cliente_id;
      centroId = this.proyectoUploadCentroSeleccionado;
      proyectoId = this.proyectoUploadSeleccionado;
    }

    let params = `?tipo=${tipo}`;
    
    if (tipo === 'empresa') {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      params += `&empresa_nombre=${encodeURIComponent(nombreEmpresa)}`;
    } else if (tipo === 'centro') {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      const nombreCentro = this.getNombreCentro(centroId);
      params += `&empresa_nombre=${encodeURIComponent(nombreEmpresa)}&centro_nombre=${encodeURIComponent(nombreCentro)}`;
    } else if (tipo === 'proyecto') {
      const nombreEmpresa = this.getNombreEmpresa(clienteId);
      const nombreCentro = this.getNombreCentro(centroId);
      const nombreProyecto = this.getNombreProyecto(proyectoId);
      params += `&empresa_nombre=${encodeURIComponent(nombreEmpresa)}&centro_nombre=${encodeURIComponent(nombreCentro)}&proyecto_nombre=${encodeURIComponent(nombreProyecto)}`;
    }

    this.http.delete<any>(`${this.apiBase}/documentos/eliminar/${filename}${params}`, { headers: this.headers() }).subscribe({
      next: () => {
        this.cargarDocumentos(tipo, clienteId, centroId, proyectoId);
      },
      error: (err) => {
        console.error('Error eliminando documento:', err);
      },
    });
  }
}
