import { Injectable, UnauthorizedException } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { PrismaService } from "../../database/prisma.service";
import { toPublicUser } from "../auth-user.mapper";
import type { PublicUser } from "../auth.types";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionCredentials() {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  };
}

@Injectable()
export class AuthSessionService {
  constructor(private readonly prisma: PrismaService) {}

  async issueForUser(userId: string) {
    const session = createSessionCredentials();
    await this.prisma.userSession.create({
      data: { userId, tokenHash: session.tokenHash, expiresAt: session.expiresAt },
    });
    return session.token;
  }

  async getUser(token: string): Promise<PublicUser> {
    const session = await this.prisma.userSession.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: { include: { favoriteArtists: true } } },
    });
    if (!session) throw new UnauthorizedException("Sign in to continue.");
    if (session.expiresAt <= new Date()) {
      await this.prisma.userSession.delete({ where: { id: session.id } });
      throw new UnauthorizedException("Your session has expired. Please sign in again.");
    }
    return toPublicUser(session.user);
  }

  async revoke(token: string | null) {
    if (!token) return;
    await this.prisma.userSession.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
  }
}
