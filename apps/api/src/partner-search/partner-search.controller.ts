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
import { PartnerSearchService } from './partner-search.service';
import {
  ApplyPartnerSearchDto,
  CreatePartnerSearchListingDto,
  QueryPartnerSearchDto,
  UpdatePartnerSearchApplicationStatusDto,
  UpdatePartnerSearchListingDto,
} from './dto/partner-search.dto';

@ApiTags('Partner Search (Proje Ortağı Arama)')
@Controller('partner-search')
export class PartnerSearchController {
  constructor(private readonly partnerSearchService: PartnerSearchService) {}

  @Get()
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  @ApiOperation({ summary: 'Çok boyutlu filtrelerle proje ortağı ilanlarını listele' })
  @ApiQuery({ name: 'sectorCode', required: false })
  @ApiQuery({ name: 'actionCode', required: false })
  @ApiQuery({ name: 'targetCountry', required: false })
  @ApiQuery({ name: 'posterRole', required: false })
  @ApiQuery({ name: 'callRound', required: false })
  @ApiQuery({ name: 'workingLanguage', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'organisationId', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiResponse({ status: 200, description: 'Filtrelenmiş proje ortağı ilanları' })
  findAll(@Query() query: QueryPartnerSearchDto) {
    return this.partnerSearchService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Tekil proje ortağı ilan detayını getir' })
  @ApiResponse({ status: 200, description: 'Proje ortağı ilanı' })
  findOne(@Param('id') id: string) {
    return this.partnerSearchService.findOne(id);
  }

  @Post()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({ summary: 'Yeni proje ortağı arama ilanı yayınla' })
  @ApiResponse({ status: 201, description: 'İlan başarıyla oluşturuldu' })
  create(
    @Body() dto: CreatePartnerSearchListingDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'partner-search-create',
  ) {
    return this.partnerSearchService.create(dto, correlationId);
  }

  @Patch(':id')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({ summary: 'Proje ortağı ilanını veya durumunu güncelle' })
  @ApiResponse({ status: 200, description: 'İlan güncellendi' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePartnerSearchListingDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'partner-search-update',
  ) {
    return this.partnerSearchService.update(id, dto, correlationId);
  }

  @Get(':id/apply')
  @ApiOperation({ summary: 'Bir proje ortağı ilanına yapılan başvuruları listele' })
  @ApiResponse({ status: 200, description: 'İlana ait ortaklık başvuruları' })
  listApplications(@Param('id') id: string) {
    return this.partnerSearchService.listApplications(id);
  }

  @Post(':id/apply')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({
    summary: 'Proje ortağı ilanına OID, ülke ve aktif rol doğrulaması ile ortaklık başvurusu gönder',
  })
  @ApiResponse({ status: 201, description: 'Ortaklık başvurusu kaydedildi' })
  apply(
    @Param('id') id: string,
    @Body() dto: ApplyPartnerSearchDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'partner-search-apply',
  ) {
    return this.partnerSearchService.apply(id, dto, correlationId);
  }

  @Patch(':id/applications/:applicationId')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  @ApiOperation({ summary: 'Ortaklık başvurusunun durumunu güncelle (Kabul / Ret / Geri Çekme)' })
  @ApiResponse({ status: 200, description: 'Başvuru durumu güncellendi' })
  updateApplicationStatus(
    @Param('id') id: string,
    @Param('applicationId') applicationId: string,
    @Body() dto: UpdatePartnerSearchApplicationStatusDto,
    @Headers(CORRELATION_ID_HEADER) correlationId = 'partner-search-decision',
  ) {
    return this.partnerSearchService.updateApplicationStatus(
      id,
      applicationId,
      dto,
      correlationId,
    );
  }
}
