import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "crypto";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

console.log("Better Auth Mongo URI loaded:", Boolean(process.env.MONGODB_URI));

const mongoClient = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017/salonbook");
const database = mongoClient.db(process.env.MONGODB_DB_NAME || undefined);

const isProduction = process.env.NODE_ENV === "production";
const isBuild = process.env.NEXT_PHASE === "phase-production-build";

// `next build` can run before the host environment is configured, so only fail
// fast for a real production server, not during the build itself.
if (isProduction && !isBuild && !process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET must be set in production.");
}

if (isProduction && !isBuild && !process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI must be set in production.");
}

// This placeholder exists only so static builds can import the auth module.
// A real production server must provide BETTER_AUTH_SECRET (see the checks above).
const authSecret =
  process.env.BETTER_AUTH_SECRET ||
  (isBuild ? "build-only-9f3a7c1e5b2d4a6f8c0e2b7d913a5f7c" : "development-only-secret-change-me");

const socialProviders = {};

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

function checkPasswordRules(password) {
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new Error("Password must include one uppercase and one lowercase letter.");
  }
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  basePath: "/api/auth",
  secret: authSecret,
  database: mongodbAdapter(database),

  // Store IDs as plain strings, not MongoDB ObjectIds. The Express API uses
  // string IDs, so both projects must agree on this before the first signup.
  advanced: {
    database: {
      generateId: () => randomUUID(),
    },
  },

  // The assignment calls this the "users" collection, so we name it explicitly.
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "customer",
        returned: true,
        input: false,
      },
      isBlocked: {
        type: "boolean",
        defaultValue: false,
        returned: true,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        returned: true,
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    password: {
      hash: async (password) => {
        checkPasswordRules(password);
        return hashPassword(password);
      },
    },
  },

  socialProviders,

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
          isBlocked: user.isBlocked,
        }),
      },
    }),
  ],

  // Public sign-up can never create an admin account.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: "customer",
            isBlocked: false,
          },
        }),
      },
    },
  },
});
