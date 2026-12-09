import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { toPublicUser } from "../auth-user.mapper";
import { parsePreferenceUpdate } from "../auth-validation";

@Injectable()
export class AuthPreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  async update(userId: string, input: unknown) {
    const { city, favoriteArtists } = parsePreferenceUpdate(input);
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        city,
        favoriteArtists: {
          deleteMany: {},
          create: favoriteArtists.map((name) => ({ name })),
        },
      },
      include: { favoriteArtists: true },
    });
    return toPublicUser(user);
  }
}
