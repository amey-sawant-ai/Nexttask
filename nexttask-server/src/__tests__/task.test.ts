import request from "supertest";
import mongoose from "mongoose";
import app from "../app";
import Task from "../models/task.model";
import User from "../models/user.model";

// ── Setup & Teardown ─────────────────────────────────────────

let authToken: string = "";
let testUserId: string = "";

beforeAll(async () => {
  const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/nexttask-test";
  await mongoose.connect(mongoURI);
  
  // Clear collections
  await User.deleteMany({});
  await Task.deleteMany({});

  // Seed a test user for task testing
  const res = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Task Tester",
      email: "tester@example.com",
      password: "password123",
    });
  
  authToken = res.body.data.token;
  testUserId = res.body.data.user._id;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

// ── Authenticated Request Helpers ────────────────────────────

const authGet = (url: string) =>
  request(app).get(url).set("Authorization", `Bearer ${authToken}`);

const authPost = (url: string) =>
  request(app).post(url).set("Authorization", `Bearer ${authToken}`);

const authPut = (url: string) =>
  request(app).put(url).set("Authorization", `Bearer ${authToken}`);

const authDelete = (url: string) =>
  request(app).delete(url).set("Authorization", `Bearer ${authToken}`);

// ── Task Helpers ─────────────────────────────────────────────

const sampleTask = {
  title: "Complete project documentation",
  description: "Write comprehensive docs for the API",
  priority: "High",
  dueDate: "2026-07-15",
};

const createTask = (overrides = {}) =>
  authPost("/api/tasks")
    .send({ ...sampleTask, ...overrides });

const seedTasks = async () => {
  await createTask({ title: "Alpha task", status: "Pending", priority: "Low" });
  await createTask({ title: "Beta task", status: "In Progress", priority: "Medium" });
  await createTask({ title: "Gamma task", status: "Completed", priority: "High" });
  await createTask({ title: "Delta task", status: "Pending", priority: "High", dueDate: "2026-08-01" });
};

// ═════════════════════════════════════════════════════════════
// AUTHENTICATION ENDPOINTS
// ═════════════════════════════════════════════════════════════

describe("Auth Endpoints", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "John Doe",
          email: "john@example.com",
          password: "password123",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.name).toBe("John Doe");
      expect(res.body.data.user.email).toBe("john@example.com");
      expect(res.body.data.token).toBeDefined();
    });

    it("should reject duplicate email registration", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Duplicate User",
          email: "tester@example.com", // seeded in beforeAll
          password: "password123",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("already registered");
    });

    it("should reject short passwords", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Short Pass",
          email: "short@example.com",
          password: "123",
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Password must be at least 6 characters");
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login successfully with correct credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "tester@example.com",
          password: "password123",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe("tester@example.com");
    });

    it("should reject login with wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "tester@example.com",
          password: "wrongpassword",
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Invalid email or password");
    });
  });

  describe("GET /api/auth/me", () => {
    it("should retrieve profile when logged in", async () => {
      const res = await authGet("/api/auth/me");

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe("tester@example.com");
    });

    it("should return 401 when accessing profile without token", async () => {
      const res = await request(app).get("/api/auth/me");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});

// ═════════════════════════════════════════════════════════════
// HEALTH CHECK (PUBLIC)
// ═════════════════════════════════════════════════════════════

describe("GET /health", () => {
  it("should return status OK without auth", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "OK" });
  });
});

// ═════════════════════════════════════════════════════════════
// CREATE TASK — POST /api/tasks (PROTECTED)
// ═════════════════════════════════════════════════════════════

describe("POST /api/tasks", () => {
  it("should return 401 if unauthorized", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send(sampleTask);
    expect(res.status).toBe(401);
  });

  it("should create a task with all fields", async () => {
    const res = await createTask();

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe("Task created successfully");
    expect(res.body.data.title).toBe(sampleTask.title);
    expect(res.body.data.description).toBe(sampleTask.description);
    expect(res.body.data.priority).toBe("High");
    expect(res.body.data.status).toBe("Pending");
    expect(res.body.data.user).toBe(testUserId); // Scoped to test user
    expect(res.body.data._id).toBeDefined();
  });

  it("should apply default values (status=Pending, priority=Medium)", async () => {
    const res = await createTask({ priority: undefined, status: undefined });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe("Pending");
    expect(res.body.data.priority).toBe("Medium");
  });

  it("should reject empty title", async () => {
    const res = await createTask({ title: "" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Validation failed");
  });
});

// ═════════════════════════════════════════════════════════════
// GET ALL TASKS — GET /api/tasks (PROTECTED)
// ═════════════════════════════════════════════════════════════

describe("GET /api/tasks", () => {
  beforeEach(async () => {
    await seedTasks();
  });

  it("should return all tasks with pagination metadata", async () => {
    const res = await authGet("/api/tasks");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.data).toHaveLength(4);
    expect(res.body.data.pagination.totalTasks).toBe(4);
  });

  it("should return tasks sorted by newest first (default)", async () => {
    const res = await authGet("/api/tasks");

    const titles = res.body.data.data.map((t: any) => t.title);
    expect(titles[0]).toBe("Delta task");
    expect(titles[3]).toBe("Alpha task");
  });

  it("should search by title (case-insensitive)", async () => {
    const res = await authGet("/api/tasks?search=alpha");

    expect(res.body.data.data).toHaveLength(1);
    expect(res.body.data.data[0].title).toBe("Alpha task");
  });

  it("should filter by status", async () => {
    const res = await authGet("/api/tasks?status=Pending");

    expect(res.body.data.data).toHaveLength(2);
    res.body.data.data.forEach((task: any) => {
      expect(task.status).toBe("Pending");
    });
  });

  it("should sort alphabetical", async () => {
    const res = await authGet("/api/tasks?sort=alphabetical");

    const titles = res.body.data.data.map((t: any) => t.title);
    expect(titles).toEqual(["Alpha task", "Beta task", "Delta task", "Gamma task"]);
  });

  it("should paginate results (page 1, limit 2)", async () => {
    const res = await authGet("/api/tasks?page=1&limit=2");

    expect(res.body.data.data).toHaveLength(2);
    expect(res.body.data.pagination.totalPages).toBe(2);
  });
});

// ═════════════════════════════════════════════════════════════
// SCOPE VALIDATION (MULTI-USER SECURITY)
// ═════════════════════════════════════════════════════════════

describe("Multi-User Scoping & Isolation", () => {
  let otherUserToken: string;

  beforeAll(async () => {
    // Register another user
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Other User",
        email: "other@example.com",
        password: "password123",
      });
    otherUserToken = res.body.data.token;
  });

  it("User B should not be able to retrieve User A's tasks", async () => {
    // 1. User A creates a task
    const taskRes = await createTask({ title: "Secret task for User A" });
    const taskId = taskRes.body.data._id;

    // 2. User B tries to fetch User A's task
    const res = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${otherUserToken}`);

    // Should return 404 since it's filtered by user scope
    expect(res.status).toBe(404);
  });

  it("User B should not be able to update User A's tasks", async () => {
    const taskRes = await createTask({ title: "Secret task for User A" });
    const taskId = taskRes.body.data._id;

    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${otherUserToken}`)
      .send({ title: "Hacked!" });

    expect(res.status).toBe(404);
  });

  it("User B should not be able to delete User A's tasks", async () => {
    const taskRes = await createTask({ title: "Secret task for User A" });
    const taskId = taskRes.body.data._id;

    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set("Authorization", `Bearer ${otherUserToken}`);

    expect(res.status).toBe(404);
  });
});

// ═════════════════════════════════════════════════════════════
// UPDATE & DELETE TASK (PROTECTED)
// ═════════════════════════════════════════════════════════════

describe("PUT /api/tasks/:id & DELETE /api/tasks/:id", () => {
  it("should update a task", async () => {
    const created = await createTask();
    const id = created.body.data._id;

    const res = await authPut(`/api/tasks/${id}`)
      .send({ title: "Updated Title", status: "In Progress" });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Updated Title");
    expect(res.body.data.status).toBe("In Progress");
  });

  it("should delete a task", async () => {
    const created = await createTask();
    const id = created.body.data._id;

    const res = await authDelete(`/api/tasks/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Task deleted successfully");

    // Verify it is gone
    const verify = await authGet(`/api/tasks/${id}`);
    expect(verify.status).toBe(404);
  });
});

// ═════════════════════════════════════════════════════════════
// STATISTICS — GET /api/tasks/stats (PROTECTED)
// ═════════════════════════════════════════════════════════════

describe("GET /api/tasks/stats", () => {
  it("should return correct statistics for authenticated user", async () => {
    await seedTasks();

    const res = await authGet("/api/tasks/stats");

    expect(res.status).toBe(200);
    expect(res.body.data.totalTasks).toBe(4);
    expect(res.body.data.completedTasks).toBe(1);
    expect(res.body.data.completionPercentage).toBe(25);
  });
});
