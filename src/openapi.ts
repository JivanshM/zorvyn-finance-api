export const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "Zorvyn Finance Dashboard API",
    version: "1.0.0",
    description:
      "Backend API for a finance dashboard with role-based access control, financial record management, and analytics.\n\n## Authentication\nMost endpoints require a Bearer token. Get one via `POST /api/auth/login` or `POST /api/auth/register`.\n\n## Demo Credentials\n| Role | Email | Password |\n|------|-------|----------|\n| Admin | admin@zorvyn.com | password123 |\n| Analyst | analyst@zorvyn.com | password123 |\n| Viewer | viewer@zorvyn.com | password123 |",
  },
  servers: [{ url: "/", description: "Current server" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http" as const,
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          email: { type: "string", format: "email" },
          name: { type: "string" },
          role: { type: "string", enum: ["viewer", "analyst", "admin"] },
          status: { type: "string", enum: ["active", "inactive"] },
          created_at: { type: "string", format: "date-time" },
          updated_at: { type: "string", format: "date-time" },
        },
      },
      FinancialRecord: {
        type: "object",
        properties: {
          id: { type: "integer" },
          amount: { type: "number" },
          type: { type: "string", enum: ["income", "expense"] },
          category: { type: "string" },
          date: { type: "string", format: "date" },
          description: { type: "string", nullable: true },
          created_by: { type: "integer" },
          deleted_at: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" },
          updated_at: { type: "string", format: "date-time" },
        },
      },
      Pagination: {
        type: "object",
        properties: {
          page: { type: "integer" },
          limit: { type: "integer" },
          total: { type: "integer" },
          total_pages: { type: "integer" },
        },
      },
      Error: {
        type: "object",
        properties: {
          error: { type: "string" },
        },
      },
      ValidationError: {
        type: "object",
        properties: {
          error: { type: "string" },
          details: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        summary: "Register a new user",
        description: "Creates a new user account with the default `viewer` role. Returns the user profile and a JWT token.",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "name"],
                properties: {
                  email: { type: "string", format: "email", example: "user@example.com" },
                  password: { type: "string", minLength: 8, example: "password123" },
                  name: { type: "string", example: "John Doe" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "User registered successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    user: { $ref: "#/components/schemas/User" },
                    token: { type: "string" },
                  },
                },
              },
            },
          },
          "400": { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } } },
          "409": { description: "Email already registered", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/auth/login": {
      post: {
        summary: "Login",
        description: "Authenticate with email and password. Returns a JWT token valid for 24 hours.",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "admin@zorvyn.com" },
                  password: { type: "string", example: "password123" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    user: { $ref: "#/components/schemas/User" },
                    token: { type: "string" },
                  },
                },
              },
            },
          },
          "401": { description: "Invalid credentials", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          "403": { description: "Account inactive", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/users": {
      get: {
        summary: "List all users",
        description: "Returns a paginated list of all users. **Admin only.**",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "query", name: "page", schema: { type: "integer", default: 1 }, description: "Page number" },
          { in: "query", name: "limit", schema: { type: "integer", default: 20 }, description: "Items per page" },
        ],
        responses: {
          "200": {
            description: "Paginated user list",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { type: "array", items: { $ref: "#/components/schemas/User" } },
                    pagination: { $ref: "#/components/schemas/Pagination" },
                  },
                },
              },
            },
          },
          "401": { description: "Not authenticated" },
          "403": { description: "Insufficient permissions (admin required)" },
        },
      },
    },
    "/api/users/me": {
      get: {
        summary: "Get current user profile",
        description: "Returns the authenticated user's profile.",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Current user", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          "401": { description: "Not authenticated" },
        },
      },
    },
    "/api/users/{id}": {
      get: {
        summary: "Get user by ID",
        description: "Returns a single user by their ID. **Admin only.**",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "User details", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          "404": { description: "User not found" },
        },
      },
      patch: {
        summary: "Update user details",
        description: "Update a user's name or email. **Admin only.**",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Updated Name" },
                  email: { type: "string", format: "email" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "User updated", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          "404": { description: "User not found" },
          "409": { description: "Email already in use" },
        },
      },
    },
    "/api/users/{id}/role": {
      patch: {
        summary: "Change user role",
        description: "Assign a new role to a user. **Admin only.**",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["role"],
                properties: {
                  role: { type: "string", enum: ["viewer", "analyst", "admin"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Role updated", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          "404": { description: "User not found" },
        },
      },
    },
    "/api/users/{id}/status": {
      patch: {
        summary: "Activate or deactivate user",
        description: "Change a user's status to active or inactive. Inactive users cannot login. **Admin only.**",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["active", "inactive"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Status updated", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          "404": { description: "User not found" },
        },
      },
    },
    "/api/records": {
      get: {
        summary: "List financial records",
        description: "Returns a paginated, filterable list of financial records. Supports search, type/category/date filters.",
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "query", name: "page", schema: { type: "integer", default: 1 }, description: "Page number" },
          { in: "query", name: "limit", schema: { type: "integer", default: 20, maximum: 100 }, description: "Items per page (max 100)" },
          { in: "query", name: "type", schema: { type: "string", enum: ["income", "expense"] }, description: "Filter by record type" },
          { in: "query", name: "category", schema: { type: "string" }, description: "Filter by category" },
          { in: "query", name: "date_from", schema: { type: "string", format: "date" }, description: "Start date (YYYY-MM-DD)" },
          { in: "query", name: "date_to", schema: { type: "string", format: "date" }, description: "End date (YYYY-MM-DD)" },
          { in: "query", name: "search", schema: { type: "string" }, description: "Search in description and category" },
        ],
        responses: {
          "200": {
            description: "Paginated records",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { type: "array", items: { $ref: "#/components/schemas/FinancialRecord" } },
                    pagination: { $ref: "#/components/schemas/Pagination" },
                  },
                },
              },
            },
          },
          "401": { description: "Not authenticated" },
        },
      },
      post: {
        summary: "Create a financial record",
        description: "Create a new income or expense record. **Admin only.**",
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["amount", "type", "category", "date"],
                properties: {
                  amount: { type: "number", minimum: 0.01, example: 1500.50 },
                  type: { type: "string", enum: ["income", "expense"], example: "income" },
                  category: { type: "string", example: "Consulting" },
                  date: { type: "string", format: "date", example: "2026-04-01" },
                  description: { type: "string", example: "Q2 consulting payment" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Record created", content: { "application/json": { schema: { $ref: "#/components/schemas/FinancialRecord" } } } },
          "400": { description: "Validation error" },
          "403": { description: "Insufficient permissions (admin required)" },
        },
      },
    },
    "/api/records/categories": {
      get: {
        summary: "List all categories",
        description: "Returns an array of all unique category names from non-deleted records.",
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "List of categories",
            content: { "application/json": { schema: { type: "array", items: { type: "string" } } } },
          },
        },
      },
    },
    "/api/records/{id}": {
      get: {
        summary: "Get record by ID",
        description: "Returns a single financial record.",
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Record details", content: { "application/json": { schema: { $ref: "#/components/schemas/FinancialRecord" } } } },
          "404": { description: "Record not found" },
        },
      },
      patch: {
        summary: "Update a record",
        description: "Update fields on an existing financial record. **Admin only.**",
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  amount: { type: "number", minimum: 0.01 },
                  type: { type: "string", enum: ["income", "expense"] },
                  category: { type: "string" },
                  date: { type: "string", format: "date" },
                  description: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Record updated", content: { "application/json": { schema: { $ref: "#/components/schemas/FinancialRecord" } } } },
          "403": { description: "Insufficient permissions" },
          "404": { description: "Record not found" },
        },
      },
      delete: {
        summary: "Delete a record (soft delete)",
        description: "Marks a record as deleted (sets `deleted_at` timestamp). The record is excluded from listings but preserved in the database. **Admin only.**",
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        responses: {
          "204": { description: "Record deleted" },
          "403": { description: "Insufficient permissions" },
          "404": { description: "Record not found" },
        },
      },
    },
    "/api/dashboard/summary": {
      get: {
        summary: "Financial summary",
        description: "Returns total income, total expenses, net balance, and record count. **Analyst or Admin only.**",
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Financial summary",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    total_income: { type: "number", example: 180556.25 },
                    total_expenses: { type: "number", example: 41707.64 },
                    net_balance: { type: "number", example: 138848.61 },
                    record_count: { type: "integer", example: 60 },
                  },
                },
              },
            },
          },
          "403": { description: "Insufficient permissions (analyst minimum)" },
        },
      },
    },
    "/api/dashboard/category-totals": {
      get: {
        summary: "Category-wise totals",
        description: "Returns totals grouped by category and type (income/expense). **Analyst or Admin only.**",
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Category totals",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      category: { type: "string" },
                      type: { type: "string", enum: ["income", "expense"] },
                      total: { type: "number" },
                      count: { type: "integer" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/dashboard/trends": {
      get: {
        summary: "Income/expense trends",
        description: "Returns income, expense, and net values grouped by time period. **Analyst or Admin only.**",
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "query", name: "period", schema: { type: "string", enum: ["monthly", "weekly"], default: "monthly" }, description: "Grouping period" },
        ],
        responses: {
          "200": {
            description: "Trend data",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      period: { type: "string", example: "2026-03" },
                      income: { type: "number" },
                      expenses: { type: "number" },
                      net: { type: "number" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/dashboard/recent": {
      get: {
        summary: "Recent activity",
        description: "Returns the most recent financial records. Available to **all authenticated users** including viewers.",
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "query", name: "limit", schema: { type: "integer", default: 10, maximum: 50 }, description: "Number of records (max 50)" },
        ],
        responses: {
          "200": {
            description: "Recent records",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/FinancialRecord" } },
              },
            },
          },
        },
      },
    },
    "/api/health": {
      get: {
        summary: "Health check",
        tags: ["System"],
        responses: {
          "200": {
            description: "API is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    timestamp: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  tags: [
    { name: "Auth", description: "Registration and login" },
    { name: "Users", description: "User management (admin only, except /me)" },
    { name: "Records", description: "Financial record CRUD" },
    { name: "Dashboard", description: "Analytics and summaries" },
    { name: "System", description: "Health and status" },
  ],
};
