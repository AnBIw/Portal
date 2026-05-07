import {
  IsString, IsEmail, IsOptional, IsBoolean,
  IsEnum, IsMongoId, MinLength,
} from 'class-validator';
import { PartialType, OmitType } from '@nestjs/mapped-types';

export class CreateUsuarioDto {
  @IsMongoId() cliente_id: string;
  @IsString() @MinLength(3) nombre: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsEnum(['admin_cliente', 'usuario']) @IsOptional() rol?: string;
}

export class UpdateUsuarioDto extends PartialType(
  OmitType(CreateUsuarioDto, ['cliente_id', 'password'] as const),
) {
  @IsBoolean() @IsOptional() activo?: boolean;
}

export class CambiarPasswordDto {
  @IsString() @MinLength(8) password_actual: string;
  @IsString() @MinLength(8) password_nueva: string;
}
