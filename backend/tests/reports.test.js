// tests/reports.test.js
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
});

afterEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

describe("Reports API", () => {
  let token;

  beforeEach(async () => {
    const user = await User.create({ name: "User", email: "user@mail.com", password: "123456" });
    token = (
      await request(app).post("/api/auth/login").send({ email: "user@mail.com", password: "123456" })
    ).body.token;
  });

  it("should create a new report", async () => {
    const response = await request(app)
      .post("/api/reports")
      .set("Authorization", `Bearer ${token}`)
      .send({ lat: 25.3, lng: 85.1, brightnessScore: 75 });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("_id");
  });

  it("should get all reports", async () => {
    await request(app)
      .post("/api/reports")
      .set("Authorization", `Bearer ${token}`)
      .send({ lat: 25.3, lng: 85.1, brightnessScore: 75 });

    const res = await request(app)
      .get("/api/reports")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });
});
