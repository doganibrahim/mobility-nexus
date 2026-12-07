import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CORRELATION_ID_HEADER } from '../common/middleware/correlation-id.middleware';
import { DemandPoolService } from './demand-pool.service';
import {
  CreateDemandPoolOfferDto,
  CreateDemandPoolRequestDto,
  QueryDemandPoolDto,
  UpdateDemandPoolOfferStatusDto,
} from './dto/demand-pool.dto';

@ApiTags('Demand Pool (Açık Talep Havuzu)')
@Controller('demand-pool')
export class DemandPoolController {
  constructor(private readonly demandPoolService: DemandPoolService) {}

  @Get()
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  @ApiOperation({ summary: 'Açık talep havuzu kayıtlarını çoklu filtrelerle listele' })
  @ApiQuery({ name: 'sectorCode', required: false })
  @ApiQuery({ name: 'actionCode', required: false })
  @ApiQuery({ name: 'sendingCountry', required: false })
  @ApiQuery({ name: 'targetCountry', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'sourceContext', required: false })
  @ApiQuery({ name: 'requesterOrgId', required: false })
  @ApiQuery({ name: 'trackingCode', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiResponse({ status: 200, description: 'Talep havuzu kayıt listesi' })
  findAll(@Query() query: QueryDemandPoolDto) {
    return this.demandPoolService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Tekil talep havuzu kaydını getir' })
  @ApiResponse({ status: 200, description: 'Talep havuzu kaydı' })
  findOne(@Param('id') id: string) {
    return this.demandPoolService.findOne(id);
  }

  @Post()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({
    summary: 'Boş arama sonucundan veya doğrudan kurumsal ihtiyaçtan OPEN statülü talep oluştur',
  })
  @ApiResponse({ status: 201, description: 'Talep OPEN durumunda ve takip numarasıyla kaydedildi' })
  create(
    @Body() dto: CreateDemandPoolRequestDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'demand-pool-create',
  ) {
    return this.demandPoolService.create(dto, correlationId);
  }

  @Get(':id/offers')
  @ApiOperation({ summary: 'Açık bir talebe gelen tüm teklif ve davetleri listele' })
  @ApiResponse({ status: 200, description: 'Talebe gelen teklifler' })
  listOffers(@Param('id') id: string) {
    return this.demandPoolService.listOffers(id);
  }

  @Post(':id/offers')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({
    summary: 'Host veya Partner kurumun açık talebe ülke/sektör uyumlu teklif veya davet göndermesi',
  })
  @ApiResponse({ status: 201, description: 'Teklif başarıyla gönderildi' })
  createOffer(
    @Param('id') id: string,
    @Body() dto: CreateDemandPoolOfferDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'demand-pool-offer-create',
  ) {
    return this.demandPoolService.createOffer(id, dto, correlationId);
  }

  @Patch('offers/:offerId')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({
    summary: 'Teklif kararını güncelle (ACCEPTED durumunda ana talep MATCHED statüsüne geçer)',
  })
  @ApiResponse({ status: 200, description: 'Teklif kararı işlendi' })
  updateOfferStatus(
    @Param('offerId') offerId: string,
    @Body() dto: UpdateDemandPoolOfferStatusDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'demand-pool-offer-decision',
  ) {
    return this.demandPoolService.updateOfferStatus(offerId, dto, correlationId);
  }
}
