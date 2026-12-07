import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { MatchHostsDto } from './match-hosts.dto';
import {
  EligibilityDecisionInput,
  EvaluateCriteriaRequestDto,
} from '@mobility-nexus/types';

export class EvaluateCriteriaDto implements EvaluateCriteriaRequestDto {
  @ApiProperty({
    description: 'Okul hareketlilik planlama ve filtreleme kriterleri (7 Kriter)',
    type: MatchHostsDto,
  })
  @ValidateNested()
  @Type(() => MatchHostsDto)
  criteria: MatchHostsDto;

  @ApiPropertyOptional({
    description: 'Belirli bir ev sahibi ID (opsiyonel; belirtilmezse havuzdaki tüm ev sahipleri değerlendirilir)',
    example: 'host-de-technordic',
  })
  @IsOptional()
  @IsString()
  hostId?: string;

  @ApiPropertyOptional({
    description: '11 Erasmus+ eylemi için anlık uygunluk, akreditasyon/ECHE ve ülke rotası girdi paketi (PKG-EXP-26)',
  })
  @IsOptional()
  @IsObject()
  eligibilityInput?: EligibilityDecisionInput;
}
