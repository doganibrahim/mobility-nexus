import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ReferenceService } from './reference.service';

@ApiTags('Reference Data (Taxonomy)')
@Controller('reference')
export class ReferenceController {
  constructor(private readonly referenceService: ReferenceService) {}

  @Get('countries')
  @ApiOperation({ summary: 'Erasmus+ Programı Desteklenen Ülkeler Listesi (Çift Yönlü Rota Filtreli)' })
  @ApiQuery({ name: 'sendingCountry', required: false, example: 'TR', description: 'Gönderen kurum ülke kodu (örn: TR, DE, FR)' })
  @ApiQuery({ name: 'actionCode', required: false, example: 'KA122-VET', description: 'Erasmus+ eylem kodu (örn: KA154-YOU)' })
  @ApiQuery({ name: 'allowNational', required: false, example: 'false', description: 'Gönderen ülkenin hedef olarak dahil edilip edilmeyeceği' })
  @ApiResponse({ status: 200, description: 'Ülke referans listesi' })
  getCountries(
    @Query('sendingCountry') sendingCountry?: string,
    @Query('actionCode') actionCode?: string,
    @Query('allowNational') allowNational?: string,
  ) {
    return this.referenceService.getCountries({
      sendingCountry,
      actionCode,
      allowNational: allowNational === 'true' ? true : allowNational === 'false' ? false : undefined,
    });
  }

  @Get('sectors')
  @ApiOperation({ summary: 'Mesleki Eğitim (VET) Sektör Taksonomisi' })
  @ApiResponse({ status: 200, description: 'Sektör referans listesi' })
  getSectors() {
    return this.referenceService.getSectors();
  }
}
