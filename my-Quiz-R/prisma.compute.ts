import { defineComputeConfig } from "@prisma/compute-sdk/config";

export default defineComputeConfig({
  app: {
    name: "my-quiz-r",
    framework: "nestjs",
    httpPort: 3000,
    env: ".env",
  },
});
