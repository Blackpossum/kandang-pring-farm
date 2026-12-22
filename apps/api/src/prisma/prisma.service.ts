import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { SecretsService } from '../config/secrets.service.js';

/**
 * One shared Prisma client for the whole app. The connection string is built
 * from the secret at runtime, never from an env var.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(secrets: SecretsService) {
    super({ adapter: new PrismaPg({ connectionString: secrets.databaseUrl }) });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
