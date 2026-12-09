import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { AuthCredentialsService } from "./services/auth-credentials.service";
import { AuthPreferencesService } from "./services/auth-preferences.service";
import { AuthSessionService } from "./services/auth-session.service";

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthCredentialsService, AuthPreferencesService, AuthSessionService],
  exports: [AuthService],
})
export class AuthModule {}
