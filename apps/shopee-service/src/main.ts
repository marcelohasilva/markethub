import 'dotenv/config'

import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [
          process.env.RABBITMQ_URL ??
            'amqp://guest:guest@localhost:5672',
        ],
        queue:
          process.env.RABBITMQ_SHOPEE_QUEUE ?? 'shopee_queue',
        queueOptions: { durable: true },
        prefetchCount: 1,
      },
    },
  )

  await app.listen()
}

bootstrap()
