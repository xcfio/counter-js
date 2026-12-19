import { defineConfig } from "oxlint"

export default defineConfig({
    options: { typeAware: true },
    plugins: ["node", "typescript"],
    categories: {
        correctness: "error",
        suspicious: "error",
        pedantic: "error",
        perf: "error"
    },
    ignorePatterns: [
        "**/node_modules",
        "**/dist",
        "**/.turbo",
        "**/.next",
        "**/.temp",
        "**/out",
        "**/.expo",
        "**/.agents",
        "**/.claude"
    ],
    rules: {
        "typescript/prefer-readonly-parameter-types": "off",
        "typescript/no-confusing-void-expression": "off",
        "typescript/switch-exhaustiveness-check": "off",
        "typescript/strict-boolean-expressions": "off",
        "typescript/no-unsafe-type-assertion": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/no-unused-expressions": "off",
        "typescript/no-unsafe-argument": "off",
        "typescript/strict-void-return": "off",
        "typescript/consistent-return": "off",
        "typescript/no-explicit-any": "off",
        "typescript/no-namespace": "off",
        "typescript/no-unused-vars": [
            "warn",
            {
                argsIgnorePattern: "^_",
                varsIgnorePattern: "^_"
            }
        ]
    }
})
