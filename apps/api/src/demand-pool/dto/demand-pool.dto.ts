import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  DemandPoolOfferStatus,
  DemandPoolSourceContext,
  DemandPoolSupportNeeds,
  SectorCode,
} from '@mobility-nexus/types';

export const DEMAND_POOL_SECTORS = ['VET', 'SCH', 'ADU', 'YOU', 'HED'] as const;

export const DEMAND_POOL_ACTIONS = [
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

export const DEMAND_POOL_SOURCE_CONTEXTS = [
  'MATCHING_ENGINE',
  'DIRECTORY',
  'PARTNER_SEARCH',
  'MARKETPLACE',
  'MANUAL',
] as const;

export const DEMAND_POOL_STATUSES = ['OPEN', 'MATCHED', 'CLOSED'] as const;

export class CreateDemandPoolRequestDto {
  @ApiProperty({ description: 'Talebi oluşturan kurum kimliği' })
  @IsString()
  @IsNotEmpty({ message: 'Kurum kimliği (requesterOrgId) zorunludur.' })
  @MaxLength(120)
  requesterOrgId!: string;

  @ApiPropertyOptional({ description: 'Talebi oluşturan kurum adı' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  requesterOrgName?: string;

  @ApiPropertyOptional({ description: 'Kurum Erasmus+ OID numarası (E + 8 rakam)' })
  @IsOptional()
  @IsString()
  @Matches(/^E\d{8}$/i, { message: 'OID formatı geçersizdir (E + 8 rakam olmalıdır).' })
  requesterOid?: string;

  @ApiProperty({ enum: DEMAND_POOL_ACTIONS, description: 'Erasmus+ eylem kodu' })
  @IsString()
  @IsIn(DEMAND_POOL_ACTIONS, { message: 'Geçersiz Erasmus+ eylem kodu.' })
  actionCode!: string;

  @ApiProperty({ enum: DEMAND_POOL_SECTORS, description: 'Sektör kodu' })
  @IsString()
  @IsIn(DEMAND_POOL_SECTORS, { message: 'Geçersiz sektör kodu.' })
  sectorCode!: SectorCode;

  @ApiProperty({ description: 'Gönderen kurum ülke kodu (2 harf ISO)' })
  @IsString()
  @IsNotEmpty({ message: 'Gönderen ülke kodu (sendingCountry) zorunludur.' })
  @Matches(/^[A-Za-z]{2}$/, {
    message: 'Gönderen ülke kodu 2 harfli ISO formatında olmalıdır.',
  })
  sendingCountry!: string;

  @ApiProperty({ type: [String], description: 'Tercih edilen hedef ülke kodları' })
  @IsArray()
  @IsString({ each: true })
  preferredTargetCountries!: string[];

  @ApiProperty({ description: 'Katılımcı türü (student, staff, youth, youth_worker, vb.)' })
  @IsString()
  @IsNotEmpty({ message: 'Katılımcı türü (participantType) zorunludur.' })
  @MaxLength(40)
  participantType!: string;

  @ApiProperty({ description: 'Katılımcı sayısı (1–200)' })
  @IsInt({ message: 'Katılımcı sayısı tam sayı olmalıdır.' })
  @Min(1, { message: 'Katılımcı sayısı en az 1 olmalıdır.' })
  @Max(200, { message: 'Katılımcı sayısı en fazla 200 olabilir.' })
  participantCount!: number;

  @ApiPropertyOptional({ description: 'Planlanan başlangıç penceresi veya tarih aralığı' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  startWindow?: string;

  @ApiProperty({ description: 'Faaliyet süresi (gün, 1–365)' })
  @IsInt({ message: 'Süre (gün) tam sayı olmalıdır.' })
  @Min(1, { message: 'Süre en az 1 gün olmalıdır.' })
  @Max(365, { message: 'Süre en fazla 365 gün olabilir.' })
  durationDays!: number;

  @ApiPropertyOptional({ description: 'Lojistik ve kapsayıcılık destek ihtiyaçları' })
  @IsOptional()
  @IsObject()
  supportNeeds?: DemandPoolSupportNeeds;

  @ApiPropertyOptional({ description: 'Aramadan yakalanan tüm aktif filtrelerin tam görüntüsü' })
  @IsOptional()
  @IsObject()
  filterSnapshot?: Record<string, unknown>;

  @ApiPropertyOptional({ enum: DEMAND_POOL_SOURCE_CONTEXTS, description: 'Talebin üretildiği kaynak ekran' })
  @IsOptional()
  @IsString()
  @IsIn(DEMAND_POOL_SOURCE_CONTEXTS, { message: 'Geçersiz kaynak bağlamı.' })
  sourceContext?: DemandPoolSourceContext;

  @ApiPropertyOptional({ description: 'Ek açıklama veya talep notları' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class QueryDemandPoolDto {
  @ApiPropertyOptional({ description: 'Sektör kodu veya ALL' })
  @IsOptional()
  @IsString()
  sectorCode?: string;

  @ApiPropertyOptional({ description: 'Erasmus+ eylem kodu' })
  @IsOptional()
  @IsString()
  actionCode?: string;

  @ApiPropertyOptional({ description: 'Gönderen ülke kodu' })
  @IsOptional()
  @IsString()
  sendingCountry?: string;

  @ApiPropertyOptional({ description: 'Hedef ülke kodu' })
  @IsOptional()
  @IsString()
  targetCountry?: string;

  @ApiPropertyOptional({ description: 'Durum (OPEN | MATCHED | CLOSED | ALL)' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Kaynak bağlamı' })
  @IsOptional()
  @IsString()
  sourceContext?: string;

  @ApiPropertyOptional({ description: 'Talep sahibi kurum kimliği' })
  @IsOptional()
  @IsString()
  requesterOrgId?: string;

  @ApiPropertyOptional({ description: 'Takip numarası (örn. DP-2026-XXXXXX)' })
  @IsOptional()
  @IsString()
  trackingCode?: string;

  @ApiPropertyOptional({ description: 'Serbest metin arama' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}

export const DEMAND_POOL_RESPONDER_ROLES = [
  'HOST',
  'HOSTING',
  'HOST_ORGANISATION',
  'PARTNER',
  'COORDINATOR',
] as const;

export const DEMAND_POOL_OFFER_DECISIONS = [
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
] as const;

export class CreateDemandPoolOfferDto {
  @ApiProperty({ description: 'Teklifi gönderen kurum kimliği' })
  @IsString()
  @IsNotEmpty({ message: 'Teklif gönderen kurum kimliği (responderOrgId) zorunludur.' })
  @MaxLength(120)
  responderOrgId!: string;

  @ApiPropertyOptional({ description: 'Teklifi gönderen kurum adı' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  responderOrgName?: string;

  @ApiProperty({ description: 'Teklif gönderen kurumun 2 harfli ülke kodu (örn. DE, ES)' })
  @IsString()
  @IsNotEmpty({ message: 'Teklif gönderen kurum ülke kodu zorunludur.' })
  @Matches(/^[A-Za-z]{2}$/, {
    message: 'Ülke kodu 2 harfli ISO formatında olmalıdır.',
  })
  responderCountry!: string;

  @ApiProperty({ enum: DEMAND_POOL_RESPONDER_ROLES, description: 'Teklif gönderen kurum rolü' })
  @IsString()
  @IsIn(DEMAND_POOL_RESPONDER_ROLES, {
    message: 'Yalnızca Ev Sahibi (HOST) veya Proje Ortağı (PARTNER) rolündeki kurumlar teklif gönderebilir.',
  })
  responderRole!: string;

  @ApiPropertyOptional({ type: [String], description: 'Kurumun desteklediği sektör kodları' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  responderSectors?: string[];

  @ApiPropertyOptional({ description: 'Varsa bağlı ev sahibi kurum profil kimliği' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  hostId?: string;

  @ApiProperty({ description: 'Teklif veya iş birliği daveti mesajı' })
  @IsString()
  @MinLength(10, { message: 'Teklif mesajı en az 10 karakter olmalıdır.' })
  @MaxLength(3000)
  offerMessage!: string;

  @ApiPropertyOptional({ description: 'Önerilen tarih aralığı veya dönem' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  proposedDates?: string;

  @ApiPropertyOptional({ description: 'Önerilen katılımcı kapasitesi' })
  @IsOptional()
  @IsInt({ message: 'Önerilen kapasite tam sayı olmalıdır.' })
  @Min(1, { message: 'Önerilen kapasite en az 1 olmalıdır.' })
  @Max(200)
  proposedCapacity?: number;
}

export class UpdateDemandPoolOfferStatusDto {
  @ApiProperty({ enum: DEMAND_POOL_OFFER_DECISIONS })
  @IsString()
  @IsIn(DEMAND_POOL_OFFER_DECISIONS, { message: 'Geçersiz teklif karar durumu.' })
  status!: Exclude<DemandPoolOfferStatus, 'SENT'>;

  @ApiPropertyOptional({ description: 'Karar veya geri bildirim notu' })
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  decisionNote?: string;
}
