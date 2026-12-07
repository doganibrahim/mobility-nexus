import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InformationalProgrammeView from '../../../../components/library/InformationalProgrammeView';
import {
  INFORMATIONAL_PROGRAMME_SLUGS,
  getInformationalProgrammeBySlug,
} from '../../../../lib/informational-programmes-data';

interface ProgrammePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return INFORMATIONAL_PROGRAMME_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProgrammePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getInformationalProgrammeBySlug(slug);
  if (!guide) {
    return {
      title: 'Program Bulunamadı | ErasmusMobility',
    };
  }

  return {
    title: `${guide.code} — ${guide.titleTr} | ErasmusMobility`,
    description: guide.overviewTr,
  };
}

export default async function InformationalProgrammePage({
  params,
}: ProgrammePageProps) {
  const { slug } = await params;
  const guide = getInformationalProgrammeBySlug(slug);

  if (!guide) {
    notFound();
  }

  return <InformationalProgrammeView guide={guide} />;
}
