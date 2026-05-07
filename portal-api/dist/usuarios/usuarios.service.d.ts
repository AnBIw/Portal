import { Model, Types } from 'mongoose';
import { UsuarioDocument } from './usuarios.schema';
import { CreateUsuarioDto, UpdateUsuarioDto, CambiarPasswordDto } from './usuarios.dto';
export declare class UsuariosService {
    private usuarioModel;
    constructor(usuarioModel: Model<UsuarioDocument>);
    create(dto: CreateUsuarioDto): Promise<{
        cliente_id: Types.ObjectId;
        nombre: string;
        email: string;
        rol: string;
        activo: boolean;
        ultimo_acceso?: Date;
        _id: Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        id?: any;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }>;
    findAll(page?: number, limit?: number): Promise<{
        data: (import("mongoose").FlattenMaps<UsuarioDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        pages: number;
    }>;
    findAllByCliente(cliente_id: string, page?: number, limit?: number): Promise<{
        data: (import("mongoose").FlattenMaps<UsuarioDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        pages: number;
    }>;
    findOne(id: string): Promise<import("mongoose").FlattenMaps<UsuarioDocument> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, dto: UpdateUsuarioDto): Promise<import("mongoose").FlattenMaps<UsuarioDocument> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    cambiarPassword(id: string, dto: CambiarPasswordDto): Promise<{
        message: string;
    }>;
    remove(id: string): Promise<{
        message: string;
        id: string;
    }>;
}
