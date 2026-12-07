import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  PartnerSearchApplicationStatus,
  PartnerSearchListingStatus,
  PartnerSearchPosterRole,
  PartnerSearchProposedRole,
  SectorCode,
} from '@mobility-nexus/types';

export const PARTNER_SEARCH_SECTORS = ['VET', 'SCH', 'ADU', 'YOU', 'HED'] as const;

export const PARTNER_SEARCH_ACTIONS = [
  'KA121-VET',
  'KA122-VET',
  'KA121-SCH',
  'KA122-SCH',
  'KA121-ADU',
  'KA122-ADU',
  'KA131-HED',
  'KA151-YOU',
  'KA152-YOU',
  'KA153-YOU',
  'KA154-YOU',
  'KA210-VET',
  'KA210-SCH',
  'KA210-ADU',
  'KA210-YOU',
  'KA220-VET',
  'KA220-SCH',
  'KA220-ADU',
  'KA220-YOU',
  'KA220-HED',
] as const;

export const PARTNER_SEARCH_POSTER_ROLES = [
  'COORDINATOR',
  'HOST',
  'SENDING_PARTNER',
] as const;

export const PARTNER_SEARCH_PROPOSED_ROLES = [
  'COORDINATOR',
  'HOST',
  'SENDING_PARTNER',
  'PARTNER',
] as const;

export const PARTNER_SEARCH_LISTING_STATUSES = [
  'OPEN',
  'PAUSED',
  'FILLED',
  'CLOSED',
  'EXPIRED',
] as const;

export const PARTNER_SEARCH_APPLICATION_DECISIONS = [
  'ACCEPTED',
  'DECLINED',
  'WITHDRAWN',
] as const;

export class CreatePartnerSearchListingDto {
  @ApiProperty({ description: 'İlanı açan kurum kimliği (UUID veya kurumsal ID)' })
  @IsString()
  @IsNotEmpty({ message: 'Kurum kimliği (organisationId) zorunludur.' })
  @MaxLength(120)
  organisationId!: string;

  @ApiPropertyOptional({ description: 'İlanı açan kurum adı' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  organisationName?: string;

  @ApiPropertyOptional({ description: 'İlanı açan kurum ülke kodu (2 harf ISO)' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z]{2}$/, { message: 'Kurum ülke kodu 2 harfli ISO formatında olmalıdır.' })
  organisationCountry?: string;

  @ApiPropertyOptional({ description: 'İlanı açan kurum Erasmus+ OID numarası' })
  @IsOptional()
  @IsString()
  @Matches(/^E\d{8}$/i, { message: 'Kurum OID formatı geçersizdir (E + 8 rakam olmalıdır).' })
  organisationOid?: string;

  @ApiProperty({ enum: PARTNER_SEARCH_ACTIONS, description: 'Erasmus+ eylem kodu' })
  @IsString()
  @IsIn(PARTNER_SEARCH_ACTIONS, { message: 'Geçersiz Erasmus+ eylem kodu.' })
  actionCode!: string;

  @ApiProperty({ enum: PARTNER_SEARCH_SECTORS, description: 'Sektör kodu' })
  @IsString()
  @IsIn(PARTNER_SEARCH_SECTORS, { message: 'Geçersiz sektör kodu.' })
  sectorCode!: SectorCode;

  @ApiProperty({ enum: PARTNER_SEARCH_POSTER_ROLES, description: 'İlan sahibinin proje rolü' })
  @IsString()
  @IsIn(PARTNER_SEARCH_POSTER_ROLES, { message: 'Geçersiz ilan sahibi rolü.' })
  posterRole!: PartnerSearchPosterRole;

  @ApiProperty({ description: 'İlan başlığı (Türkçe)' })
  @IsString()
  @MinLength(5, { message: 'Türkçe başlık en az 5 karakter olmalıdır.' })
  @MaxLength(255)
  titleTr!: string;

  @ApiProperty({ description: 'İlan başlığı (İngilizce)' })
  @IsString()
  @MinLength(5, { message: 'İngilizce başlık en az 5 karakter olmalıdır.' })
  @MaxLength(255)
  titleEn!: string;

  @ApiProperty({ description: 'İlan açıklaması (Türkçe)' })
  @IsString()
  @MinLength(15, { message: 'Türkçe açıklama en az 15 karakter olmalıdır.' })
  @MaxLength(5000)
  descriptionTr!: string;

  @ApiProperty({ description: 'İlan açıklaması (İngilizce)' })
  @IsString()
  @MinLength(15, { message: 'İngilizce açıklama en az 15 karakter olmalıdır.' })
  @MaxLength(5000)
  descriptionEn!: string;

  @ApiProperty({ type: [String], description: 'Hedef ülke kodları (örn. DE, ES, IT)' })
  @IsArray()
  @IsString({ each: true })
  targetCountries!: string[];

  @ApiPropertyOptional({ type: [String], description: 'Aranan ortak kurum türleri' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredPartnerTypes?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Öncelik etiketleri' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  priorityTags?: string[];

  @ApiPropertyOptional({ description: 'Çağrı dönemi (örn. 2026-R1)' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  callRound?: string;

  @ApiPropertyOptional({ description: 'Son başvuru tarihi (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Son başvuru tarihi YYYY-MM-DD formatında olmalıdır.',
  })
  applicationDeadline?: string;

  @ApiPropertyOptional({ type: [String], description: 'Çalışma dilleri (örn. EN, DE)' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  workingLanguages?: string[];

  @ApiPropertyOptional({ enum: PARTNER_SEARCH_LISTING_STATUSES })
  @IsOptional()
  @IsString()
  @IsIn(PARTNER_SEARCH_LISTING_STATUSES)
  status?: PartnerSearchListingStatus;
}

export class UpdatePartnerSearchListingDto {
  @ApiPropertyOptional({ enum: PARTNER_SEARCH_ACTIONS })
  @IsOptional()
  @IsString()
  @IsIn(PARTNER_SEARCH_ACTIONS, { message: 'Geçersiz Erasmus+ eylem kodu.' })
  actionCode?: string;

  @ApiPropertyOptional({ enum: PARTNER_SEARCH_SECTORS })
  @IsOptional()
  @IsString()
  @IsIn(PARTNER_SEARCH_SECTORS, { message: 'Geçersiz sektör kodu.' })
  sectorCode?: SectorCode;

  @ApiPropertyOptional({ enum: PARTNER_SEARCH_POSTER_ROLES })
  @IsOptional()
  @IsString()
  @IsIn(PARTNER_SEARCH_POSTER_ROLES, { message: 'Geçersiz ilan sahibi rolü.' })
  posterRole?: PartnerSearchPosterRole;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  titleTr?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  titleEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(15)
  @MaxLength(5000)
  descriptionTr?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(15)
  @MaxLength(5000)
  descriptionEn?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetCountries?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredPartnerTypes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  priorityTags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  callRound?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Son başvuru tarihi YYYY-MM-DD formatında olmalıdır.',
  })
  applicationDeadline?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  workingLanguages?: string[];

  @ApiPropertyOptional({ enum: PARTNER_SEARCH_LISTING_STATUSES })
  @IsOptional()
  @IsString()
  @IsIn(PARTNER_SEARCH_LISTING_STATUSES)
  status?: PartnerSearchListingStatus;
}

export class QueryPartnerSearchDto {
  @ApiPropertyOptional({ description: 'Sektör kodu veya ALL' })
  @IsOptional()
  @IsString()
  sectorCode?: string;

  @ApiPropertyOptional({ description: 'Erasmus+ eylem kodu' })
  @IsOptional()
  @IsString()
  actionCode?: string;

  @ApiPropertyOptional({ description: 'Hedef ülke kodu (örn. DE)' })
  @IsOptional()
  @IsString()
  targetCountry?: string;

  @ApiPropertyOptional({ description: 'İlan sahibi rolü veya ALL' })
  @IsOptional()
  @IsString()
  posterRole?: string;

  @ApiPropertyOptional({ description: 'Çağrı dönemi (örn. 2026-R1)' })
  @IsOptional()
  @IsString()
  callRound?: string;

  @ApiPropertyOptional({ description: 'Çalışma dili (örn. EN)' })
  @IsOptional()
  @IsString()
  workingLanguage?: string;

  @ApiPropertyOptional({ description: 'İlan durumu veya ALL' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'İlanı açan kurum kimliği' })
  @IsOptional()
  @IsString()
  organisationId?: string;

  @ApiPropertyOptional({ description: 'Serbest metin arama (TR/EN başlık, açıklama, kurum, etiket)' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}

export class ApplyPartnerSearchDto {
  @ApiProperty({ description: 'Başvuran kurum kimliği' })
  @IsString()
  @IsNotEmpty({ message: 'Başvuran kurum kimliği (applicantOrgId) zorunludur.' })
  @MaxLength(120)
  applicantOrgId!: string;

  @ApiPropertyOptional({ description: 'Başvuran kurum adı' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  applicantOrgName?: string;

  @ApiProperty({ description: 'Başvuran kurum 2 harfli ülke kodu (örn. TR, DE)' })
  @IsString()
  @IsNotEmpty({ message: 'Başvuran kurum ülke kodu (applicantCountry) zorunludur.' })
  @Matches(/^[A-Za-z]{2}$/, {
    message: 'Başvuran kurum ülke kodu 2 harfli ISO formatında olmalıdır.',
  })
  applicantCountry!: string;

  @ApiProperty({
    type: [String],
    description: 'Başvuran kurumun platformdaki aktif rolleri (örn. SENDING_PARTNER, HOST, COORDINATOR)',
  })
  @IsArray()
  @IsString({ each: true })
  applicantActiveRoles!: string[];

  @ApiProperty({ enum: PARTNER_SEARCH_PROPOSED_ROLES, description: 'Önerilen proje rolü' })
  @IsString()
  @IsIn(PARTNER_SEARCH_PROPOSED_ROLES, { message: 'Geçersiz önerilen ortaklık rolü.' })
  proposedRole!: PartnerSearchProposedRole;

  @ApiProperty({ description: 'Ortaklık niyet ve motivasyon mesajı' })
  @IsString()
  @MinLength(10, { message: 'Ortaklık başvuru mesajı en az 10 karakter olmalıdır.' })
  @MaxLength(3000)
  message!: string;

  @ApiProperty({ description: 'Başvuran kurum Erasmus+ OID numarası (E + 8 rakam)' })
  @IsString()
  @IsNotEmpty({ message: 'Başvuran kurum OID numarası zorunludur.' })
  @Matches(/^E\d{8}$/i, {
    message: 'Geçersiz OID formatı: E harfi ve ardından 8 rakam olmalıdır.',
  })
  oidSnapshot!: string;

  @ApiPropertyOptional({ description: 'PIF (Partner Identification Form) özet nesnesi' })
  @IsOptional()
  @IsObject()
  pifSummary?: Record<string, unknown>;
}

export class UpdatePartnerSearchApplicationStatusDto {
  @ApiProperty({ enum: PARTNER_SEARCH_APPLICATION_DECISIONS })
  @IsString()
  @IsIn(PARTNER_SEARCH_APPLICATION_DECISIONS, {
    message: 'Geçersiz başvuru karar durumu.',
  })
  status!: Exclude<PartnerSearchApplicationStatus, 'PENDING'>;

  @ApiPropertyOptional({ description: 'Karar veya geri bildirim notu' })
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  decisionNote?: string;
}
