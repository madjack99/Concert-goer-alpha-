import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import bcrypt from "bcryptjs";
import { PrismaService } from "../../database/prisma.service";
import { toPublicUser } from "../auth-user.mapper";
import { parseLogin, parseRegistration } from "../auth-validation";
import { createSessionCredentials, AuthSessionService } from "./auth-session.service";

function isUniqueConstraintError(error: unknown): error is { code: "P2002" } {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

@Injectable()
export class AuthCredentialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: AuthSessionService,
  ) {}

  async register(input: unknown) {
    const { email, password, city, favoriteArtists } = parseRegistration(input);
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("An account with that email already exists.");

    const session = createSessionCredentials();
    try {
      const user = await this.prisma.user.create({
        data: {
          email,
          passwordHash: await bcrypt.hash(password, 12),
          city,
          favoriteArtists: { create: favoriteArtists.map((name) => ({ name })) },
          sessions: {
            create: { tokenHash: session.tokenHash, expiresAt: session.expiresAt },
          },
        },
        include: { favoriteArtists: true },
      });
      return { token: session.token, user: toPublicUser(user) };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException("An account with that email already exists.");
      }
      throw error;
    }
  }

  async login(input: unknown) {
    const { email, password } = parseLogin(input);
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { favoriteArtists: true },
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException("Email or password is incorrect.");
    }

    const token = await this.sessions.issueForUser(user.id);
    return { token, user: toPublicUser(user) };
  }
}
