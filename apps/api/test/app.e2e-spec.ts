import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/database/prisma.service";

describe("GET /api/health", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns the health status", async () => {
    await request(app.getHttpServer()).get("/api/health").expect(200).expect({ status: "ok" });
  });
});

describe("POST /api/concert-search", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns matching fixture concerts with exact and similar labels", async () => {
    const today = new Date();
    const startDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    )
      .toISOString()
      .slice(0, 10);
    const end = new Date(`${startDate}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 30);

    const response = await request(app.getHttpServer())
      .post("/api/concert-search")
      .send({
        city: "Warsaw",
        artists: ["Radiohead"],
        startDate,
        endDate: end.toISOString().slice(0, 10),
      })
      .expect(201);

    expect(response.body.results).toHaveLength(3);
    expect(response.body.results[0]).toMatchObject({
      artist: "Radiohead",
      matchType: "exact",
      matchedFavoriteArtist: "Radiohead",
      venue: "PGE Narodowy",
    });
    expect(response.body.results[1]).toMatchObject({
      artist: "Thom Yorke",
      matchType: "similar",
      matchedFavoriteArtist: "Radiohead",
    });
  });

  it("returns an empty list for a city without fixtures", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/concert-search")
      .send({
        city: "Reykjavik",
        artists: ["Radiohead"],
        startDate: "2026-01-01",
        endDate: "2026-02-01",
      })
      .expect(201);

    expect(response.body.results).toEqual([]);
  });

  it("rejects invalid search criteria", async () => {
    await request(app.getHttpServer())
      .post("/api/concert-search")
      .send({ city: "Warsaw", artists: [], startDate: "2026-01-01", endDate: "2026-02-01" })
      .expect(400);
  });
});

describe("account authentication and saved preferences", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `step4-${randomUUID()}@example.test`;
  const password = "concert-finder-test-password";

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await app.close();
  });

  it("registers, stores preferences, signs out, and signs back in", async () => {
    const registration = await request(app.getHttpServer())
      .post("/api/auth/register")
      .send({
        email: ` ${email.toUpperCase()} `,
        password,
        city: "Gdansk",
        favoriteArtists: ["Björk", "björk"],
      })
      .expect(201);

    expect(registration.body.user).toMatchObject({
      email,
      city: "Gdansk",
      favoriteArtists: ["Björk"],
    });
    expect(registration.body.user.passwordHash).toBeUndefined();
    const registrationSetCookie = registration.headers["set-cookie"];
    const registrationCookieHeader = Array.isArray(registrationSetCookie)
      ? registrationSetCookie[0]
      : registrationSetCookie;
    const registrationCookie = registrationCookieHeader.split(";")[0];
    expect(registrationCookieHeader).toMatch(/HttpOnly/i);
    expect(registrationCookieHeader).toMatch(/SameSite=Lax/i);

    await request(app.getHttpServer())
      .get("/api/auth/me")
      .set("Cookie", registrationCookie)
      .expect(200)
      .expect(({ body }) => expect(body.user.email).toBe(email));

    await request(app.getHttpServer())
      .put("/api/auth/preferences")
      .set("Cookie", registrationCookie)
      .send({ city: " Warsaw ", favoriteArtists: ["Radiohead", "The Smile", "radiohead"] })
      .expect(200)
      .expect(({ body }) => {
        expect(body.user).toMatchObject({
          email,
          city: "Warsaw",
          favoriteArtists: ["Radiohead", "The Smile"],
        });
      });

    await request(app.getHttpServer())
      .delete("/api/auth/session")
      .set("Cookie", registrationCookie)
      .expect(200);
    await request(app.getHttpServer())
      .get("/api/auth/me")
      .set("Cookie", registrationCookie)
      .expect(401);

    const login = await request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ email, password })
      .expect(201);
    const loginSetCookie = login.headers["set-cookie"];
    const loginCookieHeader = Array.isArray(loginSetCookie) ? loginSetCookie[0] : loginSetCookie;
    const loginCookie = loginCookieHeader.split(";")[0];
    await request(app.getHttpServer())
      .get("/api/auth/me")
      .set("Cookie", loginCookie)
      .expect(200)
      .expect(({ body }) => {
        expect(body.user).toMatchObject({
          email,
          city: "Warsaw",
          favoriteArtists: ["Radiohead", "The Smile"],
        });
      });
  });

  it("rejects duplicate registrations and invalid credentials", async () => {
    await request(app.getHttpServer())
      .post("/api/auth/register")
      .send({ email, password })
      .expect(409);
    await request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ email, password: "incorrect-password" })
      .expect(401);
  });

  it("requires a session to update preferences", async () => {
    await request(app.getHttpServer())
      .put("/api/auth/preferences")
      .send({ city: "Warsaw", favoriteArtists: ["Radiohead"] })
      .expect(401);
  });
});
