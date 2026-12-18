import "reflect-metadata";
import "dotenv/config";

import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import * as fs from "fs";
import * as path from "path";

import { AppModule } from "./app.module";
import { isRiskyFilename } from "./classes/file-safety";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const classUploadsPrefix = path.resolve(uploadsDir, "class") + path.sep;
  app.useStaticAssets(uploadsDir, {
    prefix: "/uploads/",
    setHeaders: (
      res: { setHeader: (name: string, value: string) => unknown },
      filePath: string,
    ) => {
      const resolvedPath = path.resolve(filePath);
      if (resolvedPath.startsWith(classUploadsPrefix) && isRiskyFilename(resolvedPath)) {
        const downloadName = path.basename(resolvedPath).replace(/["\r\n]/g, "_");
        res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "sandbox");
        res.setHeader("Content-Type", "application/octet-stream");
      }
    },
  });

  const allowedOrigins = Array.from(
    new Set(
      [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        process.env.FRONTEND_URL,
      ].filter((origin): origin is string => Boolean(origin && origin.trim())),
    ),
  );

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const rawPort = (process.env.PORT ?? "").trim();
  const parsedPort = rawPort.length > 0 ? Number(rawPort) : Number.NaN;
  const port =
    Number.isFinite(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 3001;
  await app.listen(port, "0.0.0.0");
  console.log(`Server running at http://localhost:${port}`);
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
