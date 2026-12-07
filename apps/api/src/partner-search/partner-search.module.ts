import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PartnerSearchController } from './partner-search.controller';
import { PartnerSearchService } from './partner-search.service';

@Module({
  imports: [AuditModule],
  controllers: [PartnerSearchController],
  providers: [PartnerSearchService],
  exports: [PartnerSearchService],
})
export class PartnerSearchModule {}
