import { IsNotEmpty, IsString } from "class-validator";

export class LoginDto {
  @IsString({ message: "login must be a string" })
  @IsNotEmpty({ message: "login is required" })
  login!: string;

  @IsString({ message: "password must be a string" })
  @IsNotEmpty({ message: "password is required" })
  password!: string;
}
