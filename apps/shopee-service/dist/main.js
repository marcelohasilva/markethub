"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const core_1 = require("@nestjs/core");
const microservices_1 = require("@nestjs/microservices");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.createMicroservice(app_module_1.AppModule, {
        transport: microservices_1.Transport.RMQ,
        options: {
            urls: [
                process.env.RABBITMQ_URL ??
                    'amqp://guest:guest@localhost:5672',
            ],
            queue: process.env.RABBITMQ_SHOPEE_QUEUE ?? 'shopee_queue',
            queueOptions: { durable: true },
            prefetchCount: 1,
        },
    });
    await app.listen();
}
bootstrap();
