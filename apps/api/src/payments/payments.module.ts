import { Module } from '@nestjs/common';
import { MidtransClient } from './midtrans.client.js';
import { PaymentsService } from './payments.service.js';

@Module({
  providers: [MidtransClient, PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
