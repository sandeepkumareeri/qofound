import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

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
    // Cloudflare / OpenNext build output and local tool folders.
    ".open-next/**",
    ".wrangler/**",
    ".claude/**",
    "video/**",
  ]),
  {
    rules: {
      // `any` is used legitimately for Supabase response data and form library internals.
      "@typescript-eslint/no-explicit-any": "warn",
      // react/no-unescaped-entities is noisy on standard JSX attribute syntax.
      "react/no-unescaped-entities": "off",
    },
  },
]);

export default eslintConfig;
