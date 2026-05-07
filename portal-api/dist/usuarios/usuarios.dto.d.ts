export declare class CreateUsuarioDto {
    cliente_id: string;
    nombre: string;
    email: string;
    password: string;
    rol?: string;
}
declare const UpdateUsuarioDto_base: import("@nestjs/mapped-types").MappedType<Partial<Omit<CreateUsuarioDto, "password" | "cliente_id">>>;
export declare class UpdateUsuarioDto extends UpdateUsuarioDto_base {
    activo?: boolean;
}
export declare class CambiarPasswordDto {
    password_actual: string;
    password_nueva: string;
}
export {};
