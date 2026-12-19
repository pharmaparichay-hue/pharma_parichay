import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// The MongoDB data layer is typed loosely on purpose. The whole app works with
// numeric surrogate `_id`s (see `nextId` in src/lib/mongodb.ts), which the native
// driver's ObjectId-typed collections cannot express, so it uses `Collection<any>`
// casts. Those casts intentionally use `any` at the data boundary; we relax the
// rule here rather than scattering 50+ inline disables through the source.
const mongoDataLayerFiles = [
  "src/lib/mongodb.ts",
  "src/lib/db.ts",
  "src/lib/seed.ts",
  "src/lib/stores.ts",
  "src/lib/admin.ts",
  "src/lib/auth.ts",
  "src/lib/uploads.ts",
  "src/lib/superadmin.ts",
  "src/app/setup-actions.ts",
  "src/app/actions.ts",
  "src/app/superadmin-actions.ts",
  "src/app/files/**/*.ts",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    files: mongoDataLayerFiles,
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
]);

export default eslintConfig;
