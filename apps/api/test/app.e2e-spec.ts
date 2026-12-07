import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";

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
