import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { loadConfig } from "./config";
import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common";

@Catch()
class ErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<{ status: (code: number) => { json: (body: unknown) => void } }>();
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const payload = typeof body === "string" ? { error: { code: "error", message: body } } : body;
      response.status(exception.getStatus()).json(payload);
      return;
    }
    console.error(exception instanceof Error ? exception.message : "unknown error");
    response.status(500).json({ error: { code: "internal", message: "Something went wrong. Try again." } });
  }
}

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("v1", { exclude: ["health"] });
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.enableCors({ origin: true });
  app.useGlobalFilters(new ErrorFilter());
  await app.listen(config.port, "0.0.0.0");
}

void bootstrap();
