import { Injectable } from "@nestjs/common";
import { AuthCredentialsService } from "./services/auth-credentials.service";
import { AuthPreferencesService } from "./services/auth-preferences.service";
import { AuthSessionService } from "./services/auth-session.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly credentials: AuthCredentialsService,
    private readonly sessions: AuthSessionService,
    private readonly preferences: AuthPreferencesService,
  ) {}

  register(input: unknown) {
    return this.credentials.register(input);
  }

  login(input: unknown) {
    return this.credentials.login(input);
  }

  getUserForSession(token: string) {
    return this.sessions.getUser(token);
  }

  updatePreferences(userId: string, input: unknown) {
    return this.preferences.update(userId, input);
  }

  logout(token: string | null) {
    return this.sessions.revoke(token);
  }
}
