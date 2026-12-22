import { Global, Module } from '@nestjs/common';
import { AppConfigService } from './app-config.service.js';
import { SecretsService } from './secrets.service.js';

@Global()
@Module({
  providers: [SecretsService, AppConfigService],
  exports: [SecretsService, AppConfigService],
})
export class ConfigModule {}
