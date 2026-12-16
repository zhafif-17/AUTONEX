import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class GoogleLoginDto {
  @IsString({ message: "ID token Google harus berupa teks." })
  @IsNotEmpty({ message: "ID token Google wajib dikirim." })
  @MaxLength(4096, { message: "ID token Google terlalu panjang." })
  idToken!: string;
}
