import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [".next/**", ".netlify/**", "node_modules/**", "test-results/**", "playwright-report/**", "coverage/**"]
  },
  ...nextVitals,
  ...nextTs
];

export default eslintConfig;
