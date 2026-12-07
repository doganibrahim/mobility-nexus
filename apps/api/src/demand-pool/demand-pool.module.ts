import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { DemandPoolController } from './demand-pool.controller';
import { DemandPoolService } from './demand-pool.service';

@Module({
  imports: [AuditModule],
  controllers: [DemandPoolController],
  providers: [DemandPoolService],
  exports: [DemandPoolService],
})
export class DemandPoolModule {}
