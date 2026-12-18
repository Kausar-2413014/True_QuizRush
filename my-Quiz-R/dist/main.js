"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
require("dotenv/config");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const app_module_1 = require("./app.module");
const file_safety_1 = require("./classes/file-safety");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const uploadsDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const classUploadsPrefix = path.resolve(uploadsDir, "class") + path.sep;
    app.useStaticAssets(uploadsDir, {
        prefix: "/uploads/",
        setHeaders: (res, filePath) => {
            const resolvedPath = path.resolve(filePath);
            if (resolvedPath.startsWith(classUploadsPrefix) && (0, file_safety_1.isRiskyFilename)(resolvedPath)) {
                const downloadName = path.basename(resolvedPath).replace(/["\r\n]/g, "_");
                res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
                res.setHeader("X-Content-Type-Options", "nosniff");
                res.setHeader("Content-Security-Policy", "sandbox");
                res.setHeader("Content-Type", "application/octet-stream");
            }
        },
    });
    const allowedOrigins = Array.from(new Set([
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        process.env.FRONTEND_URL,
    ].filter((origin) => Boolean(origin && origin.trim()))));
    app.enableCors({
        origin: allowedOrigins,
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
    }));
    const rawPort = (process.env.PORT ?? "").trim();
    const parsedPort = rawPort.length > 0 ? Number(rawPort) : Number.NaN;
    const port = Number.isFinite(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 3001;
    await app.listen(port, "0.0.0.0");
    console.log(`Server running at http://localhost:${port}`);
}
bootstrap().catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
});
