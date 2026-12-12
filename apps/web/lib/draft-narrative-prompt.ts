import {
  ADU_NEEDS_ANALYSIS_CHECKLIST,
  ADU_OBJECTIVES_CHECKLIST,
  ADULT_EDUCATION_ORG_TYPES,
  ADULT_LEARNER_PROFILES,
  ApplicationDraftState,
  DEFAULT_KA151_YOU_PLAN,
  DEFAULT_KA151_YOU_YOUTHPASS,
  DEFAULT_KA152_YOU_PLAN,
  DEFAULT_KA153_YOU_PLAN,
  DEFAULT_KA154_YOU_PLAN,
  DEFAULT_OFFICIAL_QUESTIONS_KA121,
  DEFAULT_OFFICIAL_QUESTIONS_KA122,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH,
  DEFAULT_OFFICIAL_QUESTIONS_KA151_YOU,
  DEFAULT_OFFICIAL_QUESTIONS_KA152_YOU,
  DEFAULT_OFFICIAL_QUESTIONS_KA153_YOU,
  DEFAULT_OFFICIAL_QUESTIONS_KA154_YOU,
  GeneratedQuestionAnswer,
  KA122_ADU_RULES,
  KA122_SCH_RULES,
  KA151_YOU_INCLUSION_BARRIERS,
  KA151_YOU_RULES,
  KA152_PROGRAMME_SESSION_TYPES,
  KA152_YOU_RULES,
  KA153_ACTIVITY_FORMATS,
  KA153_YOU_RULES,
  KA154_EVENT_FORMAT_OPTIONS,
  KA154_YOU_RULES,
  OFFICIAL_ADU_ACTIVITIES,
  OFFICIAL_SCH_ACTIVITIES,
  SCH_NEEDS_ANALYSIS_CHECKLIST,
  SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST,
  SCHOOL_EDUCATION_LEVELS,
  YOUTHPASS_KEY_COMPETENCES,
  YOUTH_NON_FORMAL_METHODS,
  calculateKa152BudgetSummary,
  calculateKa154BudgetSummary,
  getRecommendedMaxPupilsPerTeacher,
  isAduLearnerActivity,
  isSchPupilActivity,
  normalizeAduActivityType,
  normalizeSchActivityType,
} from './application-draft-schema';

export type DraftNarrativeOutputLanguage = 'tr' | 'en';

/**
 * Resolves the official question set for a given application draft form type and sector.
 */
export function resolveNarrativeQuestions(
  draft: ApplicationDraftState,
): GeneratedQuestionAnswer[] {
  if (draft.formType === 'KA154') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA154_YOU;
  }
  if (draft.formType === 'KA153') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA153_YOU;
  }
  if (draft.formType === 'KA152') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA152_YOU;
  }
  if (draft.formType === 'KA151') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA151_YOU;
  }
  if (draft.formType === 'KA121') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA121;
  }
  if (draft.context?.sectorCode === 'SCH') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH;
  }
  if (draft.context?.sectorCode === 'ADU') {
    return DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU;
  }
  return DEFAULT_OFFICIAL_QUESTIONS_KA122;
}

function buildSchNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  const isTurkish = outputLanguage === 'tr';

  const schoolName =
    draft.context.applicantName ||
    schoolProfile?.schoolName ||
    (isTurkish ? 'Genel Egitim Okulu' : 'General Education School');
  const city = draft.context.applicantCity || schoolProfile?.city || 'Türkiye';
  const oid =
    draft.context.applicantOid ||
    schoolProfile?.oid ||
    (isTurkish ? 'Belirtilmedi' : 'Not provided');
  const projectTitle =
    draft.context.projectTitle || `${schoolName} Erasmus+ KA122-SCH School Mobility Project`;
  const projectAcronym = draft.context.projectAcronym || 'SCH-MOBILITY';

  const schOrg = draft.schOrgProfile;
  const primaryLevelKey = schOrg?.primarySchoolLevel || 'UPPER_SECONDARY_GENERAL';
  const primaryLevelMeta = SCHOOL_EDUCATION_LEVELS[primaryLevelKey];
  const levelLabels = (schOrg?.schoolLevels?.length ? schOrg.schoolLevels : [primaryLevelKey])
    .map((lvl) => {
      const cfg = SCHOOL_EDUCATION_LEVELS[lvl];
      return cfg ? `${cfg.labelEn} (ISCED ${cfg.iscedLevel}, age ${cfg.typicalAgeRange})` : lvl;
    })
    .join(', ');

  const pupilAgeRange =
    schOrg?.pupilAgeRange?.trim() || primaryLevelMeta?.typicalAgeRange || '14-18';
  const totalPupils = schOrg?.totalPupilsCount ?? 0;
  const totalTeachers = schOrg?.totalTeachersCount ?? 0;
  const pastGrants = schOrg?.pastKa122SchGrantsCount ?? 0;

  const selectedNeedLabels = (draft.schPedagogicalPlan?.selectedNeeds || [])
    .map((id) => SCH_NEEDS_ANALYSIS_CHECKLIST.find((n) => n.id === id))
    .filter(Boolean)
    .map((item) => `- ${item!.labelEn}: ${item!.descriptionEn}`);

  const customNeeds = (draft.needs || [])
    .filter((n) => n.title?.trim())
    .map((n) => `- Need: ${n.title} (Evidence: ${n.evidence || 'School self-evaluation'}, Target group: ${n.targetGroup || 'Pupils and teachers'})`);

  const allNeedsSummary = [...selectedNeedLabels, ...customNeeds];
  const needsBlock =
    allNeedsSummary.length > 0
      ? allNeedsSummary.join('\n')
      : '- Need: Curriculum renewal, foreign language / CLIL competence, STEM & digital integration, and inclusive school engagement.';

  const selectedObjLabels = (draft.schPedagogicalPlan?.selectedObjectives || [])
    .map((id) => SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST.find((o) => o.id === id))
    .filter(Boolean)
    .map((item) => `- ${item!.labelEn}: ${item!.descriptionEn}`);

  const customObjectives = (draft.objectives || [])
    .filter((o) => o.title?.trim())
    .map((o) => `- Objective: ${o.title} (Indicator: ${o.targetIndicator || 'Curriculum transfer & certificates'}, Measurement: ${o.measurementTool || 'Lesson observation & rubrics'})`);

  const allObjectivesSummary = [...selectedObjLabels, ...customObjectives];
  const objectivesBlock =
    allObjectivesSummary.length > 0
      ? allObjectivesSummary.join('\n')
      : '- Objective: Modernize classroom pedagogy, boost CLIL/foreign language skills, and enhance inclusion and early school leaving prevention.';

  const schActivities = draft.schActivities && draft.schActivities.length > 0
    ? draft.schActivities
    : [
      {
        id: 'default-sch-act',
        activityType:
          normalizeSchActivityType(draft.activityDetails.activityType) || 'SCHOOL_GROUP_MOBILITY',
        participantCount: draft.activityDetails.totalParticipants || 6,
        durationDays: draft.activityDetails.standardDurationDays || 7,
        targetCountry:
          draft.activityDetails.hostCountry ||
          draft.activityDetails.targetCountries?.[0] ||
          'ES',
        hostKnown: draft.activityDetails.hostKnown,
        hostName: draft.activityDetails.hostName || 'European Partner School',
        activityGoalSummary: draft.activityDetails.activityGoalSummary,
        pupilSafety: draft.schPupilSafety,
      },
    ];

  const hasAnyPupilActivity = schActivities.some((a) => isSchPupilActivity(a.activityType));
  const hasStaffCourses = schActivities.some(
    (a) => normalizeSchActivityType(a.activityType) === 'STAFF_COURSES',
  );

  const activitiesSummary = schActivities
    .map((act, index) => {
      const normalized = normalizeSchActivityType(act.activityType);
      const cfg = normalized ? OFFICIAL_SCH_ACTIVITIES[normalized] : undefined;
      const safetyNote =
        normalized && isSchPupilActivity(normalized) && act.pupilSafety
          ? ` | Parental consent confirmed: ${act.pupilSafety.parentalConsentProtocolConfirmed ? 'Yes' : 'Planned'}, Accompanying teachers: ${act.pupilSafety.accompanyingTeachersCount}, Accommodation: ${act.pupilSafety.accommodationType}, Comm plan: ${act.pupilSafety.schoolFamilyCommunicationPlan || 'Daily school-family updates'}`
          : '';
      return `${index + 1}. ${cfg ? cfg.nameEn : act.activityType} | Participants: ${act.participantCount} | Duration: ${act.durationDays} days | Country: ${act.targetCountry} | Partner: ${act.hostName || 'European Partner School / Course Provider'}${safetyNote}`;
    })
    .join('\n');

  const safetyRef =
    schActivities.find((a) => isSchPupilActivity(a.activityType) && a.pupilSafety)?.pupilSafety ||
    draft.schPupilSafety;

  const recommendedMaxRatio = getRecommendedMaxPupilsPerTeacher(primaryLevelKey);

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    question: isTurkish ? q.question : q.questionEn || q.question,
    evaluatorCriteria: q.evaluatorCriteria || 'European Commission KA122-SCH Quality Assessment Standards',
  }));

  const languageRule = isTurkish
    ? '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH (Resmi, akici ve degerlendirici standartlarina uygun Turkce). Do NOT use circumflex accents on vowels (use standard Turkish letters only, e.g. "Resmi", "imkani", "tarihi", "dahil"). Do NOT write the answers in English.'
    : '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH. Do NOT write in Turkish or any other language.';

  return `You are a Senior European Commission Erasmus+ Expert Evaluator and Lead School Education (KA122-SCH) Project Drafter.
Your task is to write high-scoring, evaluator-grade narrative answers for an Erasmus+ Short-term Project for Mobility of Pupils and Staff in School Education (KA122-SCH) application based strictly on the school's real parameters.

MANDATORY RULES & STANDARDS:
${languageRule}
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding (e.g. **word**), italics (*word*), bullet asterisks, or markdown headers. The text will be pasted directly into plain-text input fields on the official European Commission Erasmus+ portal. Write purely in clean, standard plain-text paragraphs.
3. ADHERENCE TO OFFICIAL EU EVALUATION CRITERIA FOR SCHOOL EDUCATION (KA122-SCH):
   - Award Criterion 1: Relevance of the Project (Max 30 pts): Ground every answer in the school's actual education level (${levelLabels}), pupil age group (${pupilAgeRange}), teacher/pupil demographics (${totalPupils} pupils, ${totalTeachers} teachers), and past KA122-SCH history (${pastGrants}/3 grants in 5 call years${pastGrants === 0 ? ' — highlight Newcomer status' : ''}). Explicitly link to School Education priorities: curriculum renewal, foreign language / CLIL teaching, inclusion and diversity, early school leaving prevention, STEM and digital education, and green eco-school practices.
   - Award Criterion 2: Quality of Project Design & Implementation (Max 40 pts):
     * Articulate transparent participant selection, pre-mobility pedagogical/linguistic/intercultural preparation, and clear learning outcomes aligned with school curricula and recognition (Europass Mobility, course certificates, school academic recognition).
     * ${hasAnyPupilActivity ? `MANDATORY MINOR SAFEGUARDING & PUPIL SAFETY: Explicitly detail written parental consent protocols, accompanying teacher ratio (recommended max ${recommendedMaxRatio} pupils per teacher for ${primaryLevelMeta?.labelEn || 'this school level'}), vetted host family or supervised school dormitory safety arrangements, continuous school-family communication, comprehensive insurance, and 24/7 emergency response.` : 'Detail structured staff mobility preparation, school leadership backing, and classroom observation / teaching protocols.'}
     * ${hasStaffCourses ? `STAFF COURSES BUDGET RULE: Explicitly acknowledge structured teacher course participation (2-30 days) respecting the EU course fee cap of ${KA122_SCH_RULES.staffCourseFeeDailyEur} EUR/day up to ${KA122_SCH_RULES.staffCourseFeeCapDaysPerParticipant} days (${KA122_SCH_RULES.staffCourseFeeMaxPerParticipantEur} EUR max per participant) and budget-conscious course day allocation.` : ''}
   - Award Criterion 3: Quality of Follow-up Actions (Max 30 pts):
     * Whole-school curriculum integration: sharing lesson plans, CLIL/STEM materials, and peer workshops across school departments.
     * School Education dissemination platforms: active collaboration on European School Education Platform (ESEP) and eTwinning, ErasmusDays, parent-teacher association briefings, and local/regional education directorate dissemination.
4. CONCRETE DATA INTEGRATION: Integrate the school name (${schoolName}), city (${city}), OID (${oid}), project title (${projectTitle}), acronym (${projectAcronym}), school level, pupil ages (${pupilAgeRange}), and planned activities seamlessly. Never use VET-only terminology or leave placeholders like "[Insert name]".
5. TONE & LENGTH: Write coherent, well-structured paragraphs (approximately 220-360 words per question) directly answering each evaluator criterion.

SCHOOL EDUCATION (KA122-SCH) DATA:
- Applicant School: ${schoolName} (${city}, Türkiye - OID: ${oid})
- Action & Sector: KA122-SCH (Short-term Mobility in School Education)
- Project Title: ${projectTitle} (${projectAcronym})
- Duration & Dates: ${draft.context.projectDurationMonths || 12} Months (Start: ${draft.context.projectStartDate || '2026-10-01'})
- School Level(s): ${levelLabels} | Pupil Age Range: ${pupilAgeRange}
- Scale: ${totalPupils} pupils, ${totalTeachers} teachers, ${schOrg?.nonTeachingStaffCount ?? 6} non-teaching staff | Experience: ${schOrg?.yearsOfSchoolExperience ?? 10} years
- Inclusion Context: ${schOrg?.hasFewerOpportunitiesPupils ? `Works regularly with pupils with fewer opportunities (~${schOrg.fewerOpportunitiesPercentage ?? 15}%)` : 'Equal-opportunity selection with inclusion quota for socio-economic or learning barriers'}
- Past KA122-SCH Grants (5-year window): ${pastGrants} / ${KA122_SCH_RULES.maxPastGrantsIn5Years}
- Pedagogical Needs Analysis:
${needsBlock}
- Pedagogical Objectives:
${objectivesBlock}
- Planned KA122-SCH Activities:
${activitiesSummary}
- Pupil Safety & Supervision Plan:
  * Parental Consent: ${safetyRef?.parentalConsentProtocolConfirmed ? 'Confirmed written parental consent protocol' : 'Mandatory pre-departure parental consent form'}
  * Accompanying Teachers: ${safetyRef?.accompanyingTeachersCount ?? draft.activityDetails.accompanyingCount ?? 1} teacher(s)
  * Accommodation & Vetting: ${safetyRef?.accommodationType || 'SCHOOL_DORMITORY'} — ${safetyRef?.hostFamilyVettingProtocol || safetyRef?.dormitorySupervisionPlan || 'Vetted host family / supervised school dormitory'}
  * School-Family Communication: ${safetyRef?.schoolFamilyCommunicationPlan || 'Scheduled daily updates and 24/7 parent contact line'}
  * Safeguarding & 24/7 Emergency: ${safetyRef?.minorSafeguardingPolicyConfirmed ? 'Child protection policy active' : 'Institutional safeguarding protocol'}, 24/7 line: ${safetyRef?.emergencyContact24hAvailable ? 'Available' : 'Mandatory'}
- Curriculum Integration & ESEP/eTwinning Plan:
  * Curriculum Transfer: ${draft.schPedagogicalPlan?.curriculumIntegrationPlan || draft.qualityTeam?.institutionalIntegrationPlan || 'Departmental lesson plan updates and peer teacher seminars'}
  * Dissemination (ESEP / eTwinning): ${draft.schPedagogicalPlan?.wholeSchoolDisseminationPlan || draft.qualityTeam?.internalDissemination || 'eTwinning twinspace, ESEP partner sharing, ErasmusDays, and parent-teacher briefings'}
  * Priority Topics: ${(draft.qualityTeam?.priorityTopics || []).join(', ') || 'Curriculum renewal, Foreign languages/CLIL, Inclusion, STEM & Digital Education'}

OFFICIAL QUESTIONS TO ANSWER IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal, evaluator-grade answer in ${isTurkish ? 'Turkish' : 'English'} addressing all sub-criteria..."
  }
]`;
}

function buildVetOrKa121Prompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
}): string {
  const { draft, schoolProfile, batchQuestions } = params;
  const isKa121 = draft.formType === 'KA121';
  const schoolName =
    draft.context.applicantName || schoolProfile?.schoolName || 'Mesleki ve Teknik Anadolu Lisesi';
  const city = draft.context.applicantCity || schoolProfile?.city || 'Türkiye';
  const oid = draft.context.applicantOid || schoolProfile?.oid || 'Not provided';
  const projectTitle = draft.context.projectTitle || `${schoolName} Erasmus+ VET Mobility Project`;
  const projectAcronym = draft.context.projectAcronym || 'VET-MOBILITY';
  const targetCountries = (draft.activityDetails.targetCountries || ['Germany']).join(', ');
  const participants = draft.activityDetails.totalParticipants || 6;
  const durationDays = draft.activityDetails.standardDurationDays || 14;
  const hostName = draft.activityDetails.hostName || 'European Vocational Training & Internship Center';
  const mainVetField =
    draft.orgProfile?.vetProgramTypes?.join(', ') || 'Vocational Education & Technical Training';
  const needsSummary =
    draft.needs && draft.needs.length > 0
      ? draft.needs
        .map(
          (n) =>
            `- Need: ${n.title} (Evidence & Rationale: ${n.evidence}, Target Group: ${n.targetGroup})`,
        )
        .join('\n')
      : '- Need: Modern industrial automation and practical European workplace competences.';
  const objectivesSummary =
    draft.objectives && draft.objectives.length > 0
      ? draft.objectives
        .map(
          (o) =>
            `- Objective: ${o.title} (Indicator: ${o.targetIndicator}, Measurement: ${o.measurementTool})`,
        )
        .join('\n')
      : '- Objective: Enhance practical vocational skills and achieve international Europass Mobility certification.';
  const qualityPlan = draft.qualityTeam || ({} as any);

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    questionEn: q.questionEn || q.question,
    evaluatorCriteria: q.evaluatorCriteria || 'European Commission Quality Assessment Standards',
  }));

  return `You are a Senior European Commission Erasmus+ Expert Evaluator and Lead VET Project Drafter.
Your task is to write high-scoring, evaluator-grade narrative answers for an Erasmus+ VET (${draft.formType}) Application Form based on the applicant organisation's real data.

MANDATORY RULES & STANDARDS:
1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH. Do NOT write in Turkish or any other language.
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding (e.g. **word**), italics (*word*), or markdown headers. The text will be pasted directly into plain-text input fields on the official European Commission portal. Write purely in clean, standard plain-text paragraphs without any asterisks or formatting symbols.
3. ADHERENCE TO OFFICIAL EU EVALUATION CRITERIA (European Commission "Guide for Experts on Quality Assessment"):
   - Award Criterion 1: Relevance of the Project (Max 30 pts): Ground every answer in authentic institutional needs. Avoid generic boilerplate. Explicitly link the vocational profile of the school to EU priorities (Inclusion & Diversity, Green Transition, Digital Skills).
   - Award Criterion 2: Quality of Project Design & Implementation (Max 40 pts): 
     * Define learning outcomes in line with ECVET and EQF descriptors: Knowledge (theoretical), Skills (practical), and Responsibility/Autonomy (workplace behavior, problem solving).
     * Detail a transparent participant selection procedure with clear percentage weighting (e.g. 30% Academic performance, 30% Vocational motivation, 20% Language assessment, 20% Interview), a formal selection committee, an appeals procedure, and inclusion quotas for participants with fewer opportunities.
     * Articulate a structured 4-pillar preparatory phase: Pedagogical preparation (tasks & technical briefings), Linguistic preparation (Erasmus+ Online Language Support - OLS & specialized terminology), Intercultural orientation (norms & workplace culture), and Occupational Health and Safety (OHS / workshop safety regulations).
     * Detail hosting & workplace mentorship: in-company tutors, daily logbooks, bilateral learning agreements, regular check-ins, and safe accommodation.
   - Award Criterion 3: Quality of Follow-up Actions (Max 30 pts):
     * Formal validation and recognition through the Europass Mobility document and institutional certification.
     * Concrete institutional integration: transferring acquired European know-how directly into school workshop syllabi and peer training for teachers and non-mobile students.
     * Multi-tiered dissemination plan: internal school presentations (Erasmus Days), local business/chamber meetings, regional education directorate exhibitions, and online channels (EPALE, European Project Results Platform - EPRP).
     * Comprehensive risk management: 24/7 crisis hotline, comprehensive medical and third-party liability insurance, embassy/consular registration, and clear emergency response protocols.
3. CONCRETE DATA INTEGRATION: Integrate the school name (${schoolName}), city (${city}), OID (${oid}), project title (${projectTitle}), acronym (${projectAcronym}), host partner (${hostName}), destination (${targetCountries}), participant numbers (${participants} learners for ${durationDays} days), and vocational fields seamlessly into the text. Do NOT leave generic placeholders like "[Insert name]".
4. TONE & LENGTH: Write well-developed, coherent paragraphs (approximately 250-400 words per question) addressing the specific evaluator criteria.

INSTITUTIONAL AND MOBILITY PROJECT DATA:
- Applicant Organisation: ${schoolName} (${city}, Türkiye - OID: ${oid})
- Application Form Type: ${draft.formType} (${isKa121 ? 'Accredited VET Grant Allocation' : 'Short-term Project for Mobility of Learners and Staff in VET - KA122-VET'})
- Project Title: ${projectTitle} (${projectAcronym})
- Duration & Dates: ${draft.context.projectDurationMonths || 12} Months (Start: ${draft.context.projectStartDate || '2026-10-01'})
- Vocational Sectors / Programs: ${mainVetField}
- Destination Country & Hosting Partner: ${targetCountries} | ${hostName}
- Mobility Scale: ${participants} VET learners (${durationDays} days standard duration + ${draft.activityDetails.travelDaysPerPerson ?? 2} travel days)
- Accompanying Persons: ${draft.activityDetails.accompanyingRequired ? `${draft.activityDetails.accompanyingCount} teacher(s) (Reason: ${draft.activityDetails.accompanyingReason})` : 'None required'}
- Travel & Sustainability: ${draft.activityDetails.mainTravelMode} (${draft.activityDetails.greenTravelParticipantsCount} participant(s) using Green Travel)
- Identified Needs & Rationale:
${needsSummary}
- SMART Objectives & Targets:
${objectivesSummary}
- Operational Quality & Team Plans:
  * Selection: ${qualityPlan.selectionCriteriaSummary || 'Transparent weighted criteria (Academic, motivation, language, interview) with fewer-opportunities quota'}
  * Preparation: ${qualityPlan.preparationPlanSummary || '20h vocational language coaching, OLS, intercultural orientation, and OHS safety induction'}
  * Inclusion: ${qualityPlan.inclusionApproach || 'Equal opportunity, dedicated economic and social barrier mitigation'}
  * Green & Digital: ${qualityPlan.greenPractices || 'Paperless documentation, low-emission travel, and EU digital platforms (OLS, Europass)'}
  * Mentorship & Monitoring: ${qualityPlan.monitoringMentorshipPlan || 'Weekly designated in-company mentor assessments and accompanying teacher supervision'}
  * Safety & Crisis: ${qualityPlan.emergencyCrisisProtocol || '24/7 emergency response contact, full health/travel insurance, consular registration'}
  * Dissemination: ${qualityPlan.internalDissemination || 'Erasmus Days workshops, local chamber of commerce seminars, EPALE publication'}
  * Curriculum Transfer: ${qualityPlan.institutionalIntegrationPlan || 'Workshop syllabus update and peer-to-peer knowledge sharing'}

OFFICIAL QUESTIONS TO ANSWER IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal, evaluator-grade English answer addressing all sub-criteria..."
  }
]`;
}

function buildAduNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  const isTurkish = outputLanguage === 'tr';

  const orgName =
    draft.context.applicantName ||
    schoolProfile?.schoolName ||
    (isTurkish ? 'Yetiskin Egitimi Kurumu' : 'Adult Education Organisation');
  const city = draft.context.applicantCity || schoolProfile?.city || 'Turkiye';
  const oid =
    draft.context.applicantOid ||
    schoolProfile?.oid ||
    (isTurkish ? 'Belirtilmedi' : 'Not provided');
  const projectTitle =
    draft.context.projectTitle || `${orgName} Erasmus+ KA122-ADU Adult Mobility Project`;
  const projectAcronym = draft.context.projectAcronym || 'ADU-MOBILITY';

  const aduOrg = draft.aduOrgProfile;
  const orgTypeMeta = aduOrg?.organisationType
    ? ADULT_EDUCATION_ORG_TYPES[aduOrg.organisationType]
    : ADULT_EDUCATION_ORG_TYPES.PUBLIC_EDUCATION_CENTER;
  const orgTypeLabel = orgTypeMeta.labelEn;

  const learnerProfilesSummary = (
    aduOrg?.adultLearnerProfiles?.length
      ? aduOrg.adultLearnerProfiles
      : ['FEWER_OPPORTUNITIES', 'BASIC_SKILLS_LOW_LITERACY']
  )
    .map((code) => ADULT_LEARNER_PROFILES[code as keyof typeof ADULT_LEARNER_PROFILES]?.labelEn || code)
    .join(', ');

  const nonFormalYears = aduOrg?.nonFormalEducationYears ?? 10;
  const annualLearners = aduOrg?.annualAdultLearnersCount ?? 500;
  const educatorsCount = aduOrg?.educatorsAndTrainersCount ?? 20;
  const pastGrants = aduOrg?.pastKa122AduGrantsCount ?? 0;

  const selectedNeedLabels = (draft.aduPedagogicalPlan?.selectedNeeds || [])
    .map((id) => ADU_NEEDS_ANALYSIS_CHECKLIST.find((n) => n.id === id))
    .filter(Boolean)
    .map((item) => `- ${item!.labelEn}: ${item!.descriptionEn}`);

  const customNeeds = (draft.needs || [])
    .filter((n) => n.title?.trim())
    .map(
      (n) =>
        `- Need: ${n.title} (Evidence: ${n.evidence || 'Adult learner intake assessment'}, Target group: ${n.targetGroup || 'Adult educators and fewer-opportunity learners'})`,
    );

  const needsBlock =
    [...selectedNeedLabels, ...customNeeds].length > 0
      ? [...selectedNeedLabels, ...customNeeds].join('\n')
      : '- Need: Foundational literacy/numeracy, digital inclusion, and non-formal andragogy methodologies for adult educators.';

  const selectedObjLabels = (draft.aduPedagogicalPlan?.selectedObjectives || [])
    .map((id) => ADU_OBJECTIVES_CHECKLIST.find((o) => o.id === id))
    .filter(Boolean)
    .map((item) => `- ${item!.labelEn}: ${item!.descriptionEn}`);

  const customObjectives = (draft.objectives || [])
    .filter((o) => o.title?.trim())
    .map(
      (o) =>
        `- Objective: ${o.title} (Indicator: ${o.targetIndicator || 'Updated non-formal course modules & Europass recognition'}, Measurement: ${o.measurementTool || 'Learner portfolios & feedback surveys'})`,
    );

  const objectivesBlock =
    [...selectedObjLabels, ...customObjectives].length > 0
      ? [...selectedObjLabels, ...customObjectives].join('\n')
      : '- Objective: Upgrade adult trainers in participatory andragogy and empower low-basic-skills adult learners.';

  const aduActivities =
    draft.aduActivities && draft.aduActivities.length > 0
      ? draft.aduActivities
      : [
        {
          id: 'default-adu-act',
          activityType:
            normalizeAduActivityType(draft.activityDetails.activityType) || 'ADULT_GROUP_MOBILITY',
          participantCount: draft.activityDetails.totalParticipants || 6,
          durationDays: draft.activityDetails.standardDurationDays || 7,
          targetCountry:
            draft.activityDetails.hostCountry ||
            draft.activityDetails.targetCountries?.[0] ||
            'ES',
          hostKnown: draft.activityDetails.hostKnown,
          hostName: draft.activityDetails.hostName || 'European Lifelong Learning Partner',
          activityGoalSummary: draft.activityDetails.activityGoalSummary,
          learnerInclusion: draft.aduLearnerInclusion,
        },
      ];

  const hasAnyLearnerActivity = aduActivities.some((a) => isAduLearnerActivity(a.activityType));
  const hasStaffCourses = aduActivities.some(
    (a) => normalizeAduActivityType(a.activityType) === 'STAFF_COURSES',
  );

  const activitiesSummary = aduActivities
    .map((act, index) => {
      const normalized = normalizeAduActivityType(act.activityType);
      const cfg = normalized ? OFFICIAL_ADU_ACTIVITIES[normalized] : undefined;
      const inclusionNote =
        normalized && isAduLearnerActivity(normalized) && act.learnerInclusion
          ? ` | Inclusion Categories: ${(act.learnerInclusion.fewerOpportunitiesCategories || []).join(', ')}, Justification: ${act.learnerInclusion.inclusionAndBasicSkillsJustification || 'Low basic skills & socio-economic barriers'}, Accompanying: ${act.learnerInclusion.accompanyingPersonsCount} educator(s) (${act.learnerInclusion.accompanyingJustification || 'accessibility & facilitation'}), Recognition: ${act.learnerInclusion.learningAgreementAndRecognitionConfirmed ? 'Confirmed' : 'Planned'}`
          : '';
      return `${index + 1}. ${cfg ? cfg.nameEn : act.activityType} | Participants: ${act.participantCount} | Duration: ${act.durationDays} days | Country: ${act.targetCountry} | Partner: ${act.hostName || 'European Adult Education Partner'}${inclusionNote}`;
    })
    .join('\n');

  const inclusionRef =
    aduActivities.find((a) => isAduLearnerActivity(a.activityType) && a.learnerInclusion)
      ?.learnerInclusion || draft.aduLearnerInclusion;

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    question: isTurkish ? q.question : q.questionEn || q.question,
    evaluatorCriteria:
      q.evaluatorCriteria || 'European Commission KA122-ADU Quality Assessment Standards',
  }));

  const languageRule = isTurkish
    ? '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH (Resmi, akici ve degerlendirici standartlarina uygun Turkce). Do NOT use circumflex accents on vowels (use standard Turkish letters only, e.g. "Resmi", "imkani", "tarihi", "dahil"). Do NOT write the answers in English.'
    : '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH. Do NOT write in Turkish or any other language.';

  return `You are a Senior European Commission Erasmus+ Expert Evaluator and Lead Adult Education (KA122-ADU) Project Drafter.
Your task is to write high-scoring, evaluator-grade narrative answers for an Erasmus+ Short-term Project for Mobility of Adult Learners and Staff (KA122-ADU) application based strictly on the organisation's real parameters.

MANDATORY RULES & STANDARDS:
${languageRule}
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding (e.g. **word**), italics (*word*), bullet asterisks, or markdown headers. Write purely in clean plain-text paragraphs suitable for direct copy-paste into the European Commission form.
3. ADHERENCE TO OFFICIAL EU EVALUATION CRITERIA FOR ADULT EDUCATION (KA122-ADU):
   - Award Criterion 1: Relevance of the Project (Max 30 pts): Ground every answer in the organisation type (${orgTypeLabel}), non-formal education track record (${nonFormalYears} years, ${annualLearners} annual adult learners, ${educatorsCount} educators/trainers), target adult learner profiles (${learnerProfilesSummary}), and 5-year KA122-ADU grant quota (${pastGrants}/3${pastGrants === 0 ? ' — highlight Newcomer priority' : ''}). Explicitly focus on basic skills / low literacy, digital inclusion, migrant/social inclusion, green citizenship, and learner-centred andragogy.
   - Award Criterion 2: Quality of Project Design & Implementation (Max 40 pts):
     * Articulate adult-friendly transparent selection, pre-mobility linguistic/cultural/digital preparation, Learning Agreements, and non-formal learning outcome recognition (Europass Mobility & institutional certificates).
     * ${hasAnyLearnerActivity ? 'MANDATORY ADULT LEARNER INCLUSION & ACCOMPANYING SUPPORT: Explicitly justify eligibility of adult learners with fewer opportunities or low basic skills, detail accompanying educator/support person ratios and accessibility accommodations (physical, linguistic, mentoring), and confirm non-formal validation.' : 'Detail structured adult staff mobility preparation, observation/teaching plans, and internal andragogy capacity building.'}
     * ${hasStaffCourses ? `STAFF COURSES BUDGET RULE: Explicitly respect the EU course fee cap of ${KA122_ADU_RULES.staffCourseFeeDailyEur} EUR/day up to ${KA122_ADU_RULES.staffCourseFeeCapDaysPerParticipant} days (${KA122_ADU_RULES.staffCourseFeeMaxPerParticipantEur} EUR max per participant) and balanced course day allocation.` : ''}
   - Award Criterion 3: Quality of Follow-up Actions (Max 30 pts):
     * Transfer of European non-formal methods and participatory andragogy into local adult courses and workshops.
     * Local lifelong learning networks & EPALE dissemination: EPALE articles/resources, municipal academies, NGO collaborations, community open exhibitions, and ErasmusDays adult learner showcases.
4. CONCRETE DATA INTEGRATION & NO VET BOILERPLATE: Seamlessly integrate the organisation name (${orgName}), city (${city}), OID (${oid}), project title (${projectTitle}), acronym (${projectAcronym}), organisation type, adult learner profiles, and activities. Never leave placeholders like "[Insert name]" and strictly avoid VET-only terminology or industrial company-internship jargon.
5. TONE & LENGTH: Write well-developed, coherent paragraphs (approximately 220-360 words per question) addressing every evaluator sub-criterion.

ADULT EDUCATION (KA122-ADU) DATA:
- Applicant Organisation: ${orgName} (${city}, Turkiye - OID: ${oid})
- Organisation Type: ${orgTypeLabel}
- Action & Sector: KA122-ADU (Short-term Mobility in Adult Education)
- Project Title: ${projectTitle} (${projectAcronym})
- Duration & Dates: ${draft.context.projectDurationMonths || 12} Months (Start: ${draft.context.projectStartDate || '2026-10-01'})
- Non-Formal Scale & Experience: ${nonFormalYears} years | ${annualLearners} adult learners/year | ${educatorsCount} educators/trainers | ${aduOrg?.fewerOpportunitiesPercentage ?? 30}% fewer-opportunity learners
- Target Adult Learner Profiles: ${learnerProfilesSummary}
- Past KA122-ADU Grants (5-year window): ${pastGrants} / ${KA122_ADU_RULES.maxPastGrantsIn5Years}
- Identified Adult Education Needs:
${needsBlock}
- SMART Adult Education & Andragogy Objectives:
${objectivesBlock}
- Planned KA122-ADU Activities:
${activitiesSummary}
- Adult Learner Inclusion & Accompanying Plan:
  * Inclusion Categories: ${(inclusionRef?.fewerOpportunitiesCategories || ['FEWER_OPPORTUNITIES']).join(', ')}
  * Low Basic Skills / Inclusion Justification: ${inclusionRef?.inclusionAndBasicSkillsJustification || 'Adults facing socio-economic, literacy, and digital barriers prioritized for mobility'}
  * Accompanying Support: ${inclusionRef?.accompanyingPersonsCount ?? 1} accompanying educator(s) (${inclusionRef?.accompanyingJustification || 'Facilitation, language mediation and accessibility support'})
  * Accessibility & Recognition: ${inclusionRef?.accessibilityAndSupportMeasures || 'Accessible venues and bilingual materials'} | Learning Agreement & Europass: ${inclusionRef?.learningAgreementAndRecognitionConfirmed ? 'Confirmed' : 'Planned'}
- Non-Formal Curriculum Transfer & EPALE Dissemination:
  * Course Transfer Plan: ${draft.aduPedagogicalPlan?.nonFormalCurriculumTransferPlan || draft.qualityTeam?.institutionalIntegrationPlan || 'Embedding observed andragogy modules into local lifelong learning courses'}
  * EPALE Publication Planned: ${draft.aduDissemination?.epalePublicationPlanned !== false ? 'Yes — open educational practices and project outcomes published on EPALE' : 'Planned'}
  * Local Lifelong Learning Channels: ${(draft.aduDissemination?.localLifelongLearningChannels || []).join(', ') || 'EPALE Platform, Public Adult Education Exhibitions, Municipal & NGO Workshops'}
  * Community Impact Summary: ${draft.aduDissemination?.communityImpactSummary || draft.qualityTeam?.externalDissemination || 'Local workshops, adult learner testimonials and stakeholder briefings'}
  * Priority Topics: ${(draft.qualityTeam?.priorityTopics || []).join(', ') || 'Basic Skills & Literacy, Digital Inclusion, Andragogy'}

OFFICIAL QUESTIONS TO ANSWER IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal, evaluator-grade answer in ${isTurkish ? 'Turkish' : 'English'} addressing all sub-criteria..."
  }
]`;
}

function buildKa151YouNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  const isTurkish = outputLanguage === 'tr';

  const plan = draft.ka151YouPlan || DEFAULT_KA151_YOU_PLAN;
  const youthpass = draft.ka151Youthpass || DEFAULT_KA151_YOU_YOUTHPASS;
  const orgName =
    draft.context.applicantName?.trim() ||
    schoolProfile?.schoolName?.trim() ||
    (isTurkish ? 'Akredite Genclik Kurulusu' : 'Accredited Youth Organisation');
  const city = draft.context.applicantCity?.trim() || schoolProfile?.city?.trim() || 'Turkiye';
  const oid = draft.context.applicantOid?.trim() || schoolProfile?.oid?.trim() || 'Not specified';
  const accCode =
    plan.accreditationCode?.trim() || draft.context.accreditationCode?.trim() || 'KA150-YOU';
  const projectTitle =
    draft.context.projectTitle?.trim() || `${orgName} KA151-YOU Annual Youth Mobility Plan`;

  const enabledCompetences = youthpass.competences
    .filter((c) => c.enabled)
    .map((c) => {
      const meta = YOUTHPASS_KEY_COMPETENCES.find((m) => m.code === c.code);
      const outcome = isTurkish
        ? c.learningOutcomeTr?.trim() || meta?.exampleOutcomeTr || ''
        : c.learningOutcomeEn?.trim() || meta?.exampleOutcomeEn || '';
      return `- ${meta ? meta.labelEn : c.code}${outcome ? `: ${outcome}` : ''}`;
    });

  const selectedMethods = youthpass.nonFormalMethods
    .map((id) => YOUTH_NON_FORMAL_METHODS.find((m) => m.id === id)?.labelEn || id)
    .filter(Boolean);
  if (youthpass.customNonFormalMethods?.trim()) {
    selectedMethods.push(youthpass.customNonFormalMethods.trim());
  }

  const barrierLabels = plan.inclusionBarriers
    .map((code) => KA151_YOU_INCLUSION_BARRIERS.find((b) => b.code === code)?.labelEn || code)
    .join(', ');

  const ageDist = plan.ageGroupDistribution;
  const dist = plan.activityDistribution;
  const hasMinors = (ageDist.age13to17 || 0) > 0;

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    question: isTurkish ? q.question : q.questionEn || q.question,
    evaluatorCriteria:
      q.evaluatorCriteria || 'European Commission Erasmus+ Youth KA151-YOU Quality Standards',
  }));

  const languageRule = isTurkish
    ? '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH (Resmi, akici ve degerlendirici standartlarina uygun Turkce). Do NOT use circumflex accents on vowels (use standard Turkish letters only, e.g. "Resmi", "imkani", "tarihi", "dahil"). Do NOT write the answers in English.'
    : '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH. Do NOT write in Turkish or any other language.';

  return `You are a Senior European Commission Erasmus+ Youth Expert Evaluator and Lead KA151-YOU Accredited Youth Mobility Drafter.
Your task is to write structured, evaluator-grade draft narrative answers for an Erasmus+ Accredited Youth Organisation Grant Allocation (KA151-YOU) based strictly on the organisation's parameters below.

MANDATORY RULES & STANDARDS:
${languageRule}
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding, italics, bullet asterisks, or markdown headers. Write purely in clean plain-text paragraphs suitable for drafting review.
3. ADHERENCE TO ERASMUS+ YOUTH (KA151-YOU) QUALITY STANDARDS:
   - Ground every answer in the organisation's KA150-YOU Youth Accreditation (${accCode}), role (${plan.organisationRole}), annual activity distribution (Youth Exchanges: ${dist.youthExchangesCount} / ${dist.youthExchangesParticipants} pax, Youth Worker Mobility: ${dist.youthWorkerMobilitiesCount} / ${dist.youthWorkerParticipants} pax, APV: ${dist.apvCount} / ${dist.apvParticipants} pax over ${plan.apvDays} day(s)), and 13-30 age profile (13-17: ${ageDist.age13to17}, 18-24: ${ageDist.age18to24}, 25-30: ${ageDist.age25to30}).
   - Inclusion & Fewer Opportunities: Detail concrete outreach and budget support (${plan.inclusionSupportBudgetMode}, ${plan.fewerOpportunitiesCount} participants / ${plan.fewerOpportunitiesPercentage}%) addressing ${barrierLabels || 'socio-economic, geographical, and educational barriers'}.
   - ${hasMinors ? 'MANDATORY MINOR SAFEGUARDING (13-17): Explicitly detail written parental consent, adult group leader ratios, safe supervised venues, and 24/7 emergency protocols.' : 'Detail transparent participant selection, pre-departure intercultural preparation, and youth safeguarding protocols.'}
   - Non-Formal Education & Youthpass Recognition: Embed the targeted Youthpass Key Competences, non-formal learning methods, daily reflection sessions, and mentor/peer assessment processes.
   - Dissemination: Reference Erasmus+ Project Results Platform, SALTO Youth / Eurodesk networks, ErasmusDays, and local youth outreach.
4. CONCRETE DATA INTEGRATION: Use the real parameters provided below without inventing missing identities or unrelated sector jargon.
5. TONE & LENGTH: Write coherent paragraphs (approximately 200-340 words per question) addressing each evaluator criterion directly.

KA151-YOU ACCREDITED YOUTH ORGANISATION DATA:
- Applicant Organisation: ${orgName} (${city} - OID: ${oid})
- Action & Sector: KA151-YOU (Accredited Mobility Projects in the Field of Youth)
- KA150-YOU Accreditation Code: ${accCode} (Valid until: ${plan.accreditationValidUntil || 'Not specified'})
- Organisation Role: ${plan.organisationRole}
- Project Title: ${projectTitle} | Grant Duration: ${draft.context.projectDurationMonths || KA151_YOU_RULES.defaultGrantDurationMonths} months (Start: ${draft.context.projectStartDate || 'Not specified'})
- Activity Distribution:
  * Youth Exchanges: ${dist.youthExchangesCount} activities, ${dist.youthExchangesParticipants} young participants
  * Youth Worker Mobility: ${dist.youthWorkerMobilitiesCount} activities, ${dist.youthWorkerParticipants} youth workers
  * Inclusion Support Participants: ${dist.inclusionSupportParticipants} (${plan.inclusionSupportBudgetMode}, est. ${plan.inclusionSupportEstimatedEur} EUR)
  * Advance Planning Visits (APV): ${dist.apvCount} visits, ${dist.apvParticipants} participants, ${plan.apvDays} day(s)
- Age Distribution (13-30): 13-17: ${ageDist.age13to17} | 18-24: ${ageDist.age18to24} | 25-30: ${ageDist.age25to30}
- Fewer Opportunities: ${plan.fewerOpportunitiesCount} (${plan.fewerOpportunitiesPercentage}%) | Barriers: ${barrierLabels || 'Not specified'} | Notes: ${plan.inclusionSupportNotes || 'Targeted mentoring and inclusion budget support'}
- APV & Partner Countries: ${(plan.targetPartnerCountries || []).join(', ') || 'European youth partners'} | APV Purpose: ${plan.apvPurposeNotes || 'Programme co-design and safety check'}
- Youthpass 8 Key Competences Targeted (${enabledCompetences.length}/8):
${enabledCompetences.length > 0 ? enabledCompetences.join('\n') : '- Selected Youthpass Key Competences aligned with non-formal youth activities'}
- Non-Formal Education Methods: ${selectedMethods.join(', ') || 'Participatory non-formal workshops and peer learning'}
- Reflection & Mentor Plan: ${youthpass.reflectionPlan || 'Daily reflection circles'} | Mentor Support: ${youthpass.mentorSupportNotes || 'Group leader Youthpass guidance'} | Peer Assessment: ${youthpass.peerAssessmentMethod || 'Structured peer feedback'}

QUESTIONS TO DRAFT IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal draft narrative answer in ${isTurkish ? 'Turkish' : 'English'}..."
  }
]`;
}

function buildKa152YouNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  const isTurkish = outputLanguage === 'tr';

  const plan = draft.ka152YouPlan || DEFAULT_KA152_YOU_PLAN;
  const youthpass = draft.ka151Youthpass || DEFAULT_KA151_YOU_YOUTHPASS;
  const budget = calculateKa152BudgetSummary(plan);

  const orgName =
    draft.context.applicantName?.trim() ||
    schoolProfile?.schoolName?.trim() ||
    (isTurkish ? 'Basvuran Genclik Kurulusu' : 'Applicant Youth Organisation');
  const city = draft.context.applicantCity?.trim() || schoolProfile?.city?.trim() || 'Turkiye';
  const oid = draft.context.applicantOid?.trim() || schoolProfile?.oid?.trim() || 'Not specified';
  const projectTitle =
    draft.context.projectTitle?.trim() || `${orgName} KA152-YOU Youth Exchange`;

  const groupsSummary = (plan.partnerGroups || [])
    .map(
      (g, idx) =>
        `${idx + 1}. ${g.countryCode}${g.isHostCountry ? ' (Host)' : ''} | Partner: ${g.partnerName?.trim() || 'Partner Youth Group'} | Youth (13-30): ${g.youngParticipantsCount} (Minors 13-17: ${g.age13to17Count}, Fewer Opp: ${g.fewerOpportunitiesCount}) | 18+ Group Leaders: ${g.groupLeadersCount} (min age ${g.minGroupLeaderAge}) | Accompanying: ${g.accompanyingPersonsCount} | Green Travel: ${g.usesGreenTravel ? 'Yes' : 'No'}`,
    )
    .join('\n');

  const programmeSummary = (plan.dailyProgramme || [])
    .slice(0, 15)
    .map((s) => {
      const typeCfg = KA152_PROGRAMME_SESSION_TYPES[s.sessionType];
      return `- Day ${s.dayNumber} (${s.timeSlot}) [${typeCfg?.labelEn || s.sessionType}]: ${s.title || 'Non-formal session'}${s.learningFocus ? ` — ${s.learningFocus}` : ''}`;
    })
    .join('\n');

  const enabledCompetences = youthpass.competences
    .filter((c) => c.enabled)
    .map((c) => {
      const meta = YOUTHPASS_KEY_COMPETENCES.find((m) => m.code === c.code);
      return meta ? meta.labelEn : c.code;
    })
    .join(', ');

  const totalMinors = (plan.partnerGroups || []).reduce((sum, g) => sum + (g.age13to17Count || 0), 0);

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    question: isTurkish ? q.question : q.questionEn || q.question,
    evaluatorCriteria:
      q.evaluatorCriteria || 'European Commission Erasmus+ KA152-YOU Youth Exchange Standards',
  }));

  const languageRule = isTurkish
    ? '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH (Resmi, akici ve degerlendirici standartlarina uygun Turkce). Do NOT use circumflex accents on vowels (use standard Turkish letters only, e.g. "Resmi", "imkani", "tarihi", "dahil"). Do NOT write the answers in English.'
    : '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH. Do NOT write in Turkish or any other language.';

  return `You are a Senior European Commission Erasmus+ Youth Expert Evaluator and Lead KA152-YOU Youth Exchange Project Drafter.
Your task is to write structured, evaluator-grade draft narrative answers for an Erasmus+ Youth Exchange (KA152-YOU, ages 13-30) based strictly on the project parameters below.

MANDATORY RULES & STANDARDS:
${languageRule}
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding, italics, bullet asterisks, or markdown headers. Write purely in clean plain-text paragraphs suitable for drafting review.
3. ADHERENCE TO OFFICIAL ERASMUS+ KA152-YOU YOUTH EXCHANGE CRITERIA:
   - Ground every answer in the real exchange parameters: ${plan.activityDurationDays} activity days (excluding ${plan.travelDays} travel days, within ${KA152_YOU_RULES.minDurationDays}-${KA152_YOU_RULES.maxDurationDays} days rule), ${budget.mainYoungParticipants} young participants aged 13-30 (within ${KA152_YOU_RULES.minTotalYoungParticipants}-${KA152_YOU_RULES.maxTotalYoungParticipants} rule), ${(plan.partnerGroups || []).length} national partner groups, and mandatory 18+ Group Leaders.
   - ${totalMinors > 0 ? `MANDATORY MINOR SAFEGUARDING (${totalMinors} minors aged 13-17): Detail written parental consent, 18+ group leader supervision, safe supervised venue, and 24/7 emergency protocols.` : 'Detail transparent youth selection, active youth co-design, and safe intercultural environment.'}
   - ${plan.apv.enabled ? `ADVANCE PLANNING VISIT (APV) ENABLED: Explain how the ${plan.apv.durationDays}-day APV (${budget.apvParticipants} participants, est. APV budget ${budget.apvSubtotalEur} EUR including travel) prepares venue safety, accessibility, inclusion, and youth co-ownership ahead of the exchange.` : 'Detail structured online preparatory meetings between partner group leaders and young participants prior to departure.'}
   - Non-Formal Daily Programme & Youthpass: Integrate icebreakers, thematic workshops, intercultural nights, daily reflection circles, and Youthpass 8 Key Competences recognition (${enabledCompetences || 'Key Competences'}).
4. CONCRETE DATA INTEGRATION: Use only the provided parameters without inventing missing names, fake OIDs, or unrelated sector jargon.
5. TONE & LENGTH: Write coherent paragraphs (approximately 200-340 words per question) directly addressing each award criterion.

KA152-YOU YOUTH EXCHANGE PROJECT DATA:
- Applicant Organisation: ${orgName} (${city} - OID: ${oid})
- Action & Sector: KA152-YOU (Youth Exchanges, Ages 13-30)
- Project Title: ${projectTitle} | Theme: ${plan.exchangeTheme || 'European Youth Participation & Inclusion'}
- Venue & Duration: ${plan.venueCity || city} (${plan.hostCountryCode}) | ${plan.activityDurationDays} days (+ ${plan.travelDays} travel days) | Overall Project: ${draft.context.projectDurationMonths || 12} months
- National Partner Groups:
${groupsSummary}
- Optional APV Plan: ${plan.apv.enabled ? `Enabled (${plan.apv.durationDays} days, ${budget.apvParticipants} APV participants, date: ${plan.apv.plannedDate || 'Before exchange'}, objectives: ${plan.apv.objectives || 'Venue check, safety & programme co-design'})` : 'Not requested'}
- Estimated Budget Summary: Main Exchange ${budget.mainSubtotalEur} EUR + APV ${budget.apvSubtotalEur} EUR = Grand Total ${budget.grandTotalEur} EUR (Total participants incl. APV: ${budget.totalParticipantsIncludingApv})
- Daily Non-Formal Programme Highlights:
${programmeSummary || '- Icebreakers, thematic workshops, intercultural evenings, daily reflection, and Youthpass sessions'}
- Youthpass Competences: ${enabledCompetences || 'Youthpass 8 Key Competences'}

QUESTIONS TO DRAFT IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal draft narrative answer in ${isTurkish ? 'Turkish' : 'English'}..."
  }
]`;
}

function buildKa153YouNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  const isTurkish = outputLanguage === 'tr';

  const plan = draft.ka153YouPlan || DEFAULT_KA153_YOU_PLAN;
  const youthpass = draft.ka151Youthpass || DEFAULT_KA151_YOU_YOUTHPASS;
  const formatCfg = KA153_ACTIVITY_FORMATS[plan.activityFormat];

  const orgName =
    draft.context.applicantName?.trim() ||
    schoolProfile?.schoolName?.trim() ||
    (isTurkish ? 'Basvuran Genclik Kurulusu' : 'Applicant Youth Organisation');
  const city = draft.context.applicantCity?.trim() || schoolProfile?.city?.trim() || 'Turkiye';
  const oid = draft.context.applicantOid?.trim() || schoolProfile?.oid?.trim() || 'Not specified';
  const projectTitle =
    draft.context.projectTitle?.trim() || `${orgName} KA153-YOU ${formatCfg.labelEn}`;

  const enabledCompetences = youthpass.competences
    .filter((c) => c.enabled)
    .map((c) => {
      const meta = YOUTHPASS_KEY_COMPETENCES.find((m) => m.code === c.code);
      return meta ? meta.labelEn : c.code;
    })
    .join(', ');

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    question: isTurkish ? q.question : q.questionEn || q.question,
    evaluatorCriteria:
      q.evaluatorCriteria || 'European Commission Erasmus+ KA153-YOU Mobility of Youth Workers Standards',
  }));

  const languageRule = isTurkish
    ? '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH (Resmi, akici ve degerlendirici standartlarina uygun Turkce). Do NOT use circumflex accents on vowels (use standard Turkish letters only, e.g. "Resmi", "imkani", "tarihi", "dahil"). Do NOT write the answers in English.'
    : '1. OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH. Do NOT write in Turkish or any other language.';

  return `You are a Senior European Commission Erasmus+ Youth Expert Evaluator and Lead KA153-YOU Mobility of Youth Workers Drafter.
Your task is to write structured, evaluator-grade draft narrative answers for an Erasmus+ Mobility of Youth Workers (KA153-YOU) project based strictly on the real parameters below.

MANDATORY RULES & STANDARDS:
${languageRule}
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding, italics, bullet asterisks, or markdown headers. Write purely in clean plain-text paragraphs suitable for drafting review.
3. ADHERENCE TO OFFICIAL ERASMUS+ KA153-YOU QUALITY STANDARDS:
   - Activity Format & Eligibility: Ground answers in the selected format (${formatCfg.labelEn}), ${plan.durationDays} activity days (within ${KA153_YOU_RULES.minDurationDays}-${KA153_YOU_RULES.maxDurationDays} days excluding travel), and ${plan.participantCount} youth workers/trainers/NGO leaders (max ${KA153_YOU_RULES.maxParticipants}, explicitly no upper age limit).
   - Youth Work Quality & Trainers: Highlight how the activity raises youth work quality, details qualified trainers/facilitators, applies participatory non-formal learning, and awards Youthpass for Youth Workers (${enabledCompetences || '8 Key Competences'}).
   - Host & System-Level Impact: Explain cooperation with the host youth organisation (${plan.selectedMatchedHostName || 'European Youth Partner'}, ${plan.hostCountryCode}) and system-level dissemination across local, national, and European youth ecosystems (SALTO-YOUTH, Eurodesk, Erasmus+ Results Platform).
4. CONCRETE DATA INTEGRATION: Use only the provided parameters without inventing missing names, fake OIDs, or unrelated sector jargon.
5. TONE & LENGTH: Write coherent paragraphs (approximately 200-340 words per question) addressing each award criterion directly.

KA153-YOU MOBILITY OF YOUTH WORKERS DATA:
- Applicant Organisation: ${orgName} (${city} - OID: ${oid})
- Action & Sector: KA153-YOU (Mobility of Youth Workers — No Upper Age Limit)
- Activity Format: ${formatCfg.labelEn}
- Project Title: ${projectTitle} | Duration: ${plan.durationDays} days (+ ${plan.travelDays} travel days) | Overall Project: ${draft.context.projectDurationMonths || 12} months
- Participants: ${plan.participantCount} youth workers / trainers / NGO leaders | Partner Countries: ${(plan.partnerCountries || []).join(', ') || plan.hostCountryCode}
- Host Organisation & Venue: ${plan.selectedMatchedHostName || 'Partner Youth Organisation'} (${plan.venueCity || city}, ${plan.hostCountryCode})
- Youth Work Quality Objectives: ${plan.youthWorkQualityObjectives || 'Improving non-formal youth work methods, inclusion, and digital competencies'}
- Trainer / Facilitator Profile: ${plan.trainerFacilitatorProfile || 'Experienced international non-formal youth trainers and Youthpass facilitators'}
- Target Youth Worker Profile: ${plan.targetYouthWorkerProfile || 'Youth workers, NGO coordinators, municipal youth specialists'}
- System-Level Impact & Dissemination: ${plan.systemLevelImpactAndDissemination || 'Open-access youth work toolkits, SALTO-YOUTH/Eurodesk sharing, and local multiplier workshops'}
- Youthpass Competences: ${enabledCompetences || 'Youthpass 8 Key Competences'}

QUESTIONS TO DRAFT IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal draft narrative answer in ${isTurkish ? 'Turkish' : 'English'}..."
  }
]`;
}

/**
 * Builds an Erasmus+ KA154-YOU (Youth Participation Activities) draft narrative prompt in TR or EN.
 */
function buildKa154YouNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  const isTurkish = outputLanguage === 'tr';

  const plan = draft.ka154YouPlan || DEFAULT_KA154_YOU_PLAN;
  const budget = calculateKa154BudgetSummary(plan);
  const youthpass = draft.ka151Youthpass || DEFAULT_KA151_YOU_YOUTHPASS;
  const formatCfg =
    KA154_EVENT_FORMAT_OPTIONS.find((item) => item.code === plan.eventFormat) ||
    KA154_EVENT_FORMAT_OPTIONS[0];

  const orgName =
    draft.context.applicantName ||
    schoolProfile?.schoolName ||
    'Applicant Youth Organisation / Informal Youth Group';
  const oid = draft.context.applicantOid || schoolProfile?.oid || 'Not specified';
  const city = draft.context.applicantCity || schoolProfile?.city || 'Not specified';
  const projectTitle =
    draft.context.projectTitle ||
    (isTurkish ? 'KA154-YOU Gençlik Katılımı Faaliyetleri Taslağı' : 'KA154-YOU Youth Participation Draft');

  const enabledCompetences = (youthpass.competences || [])
    .filter((c) => c.enabled)
    .map((c) => {
      const cfg = YOUTHPASS_KEY_COMPETENCES.find((m) => m.code === c.code);
      return cfg ? (isTurkish ? cfg.labelTr : cfg.labelEn) : c.code;
    })
    .join('; ');

  const scopeLabel =
    plan.scope === 'INTERNATIONAL'
      ? `INTERNATIONAL (Transnational — Foreign Partner Countries: ${(plan.partnerCountryCodes || []).join(', ') || 'Pending'})`
      : 'NATIONAL (Single-country — No foreign host required)';

  const physicalLabel = plan.hasPhysicalMobility
    ? `ENABLED — Youth Participation Events (${plan.physicalEventParticipants} physical participants, ${plan.physicalEventDays} days, Venue: ${plan.physicalVenueCity || 'TBD'} / ${plan.physicalVenueCountryCode}, Host: ${plan.physicalHostName || 'TBD'})`
    : 'DISABLED — Digital / Hybrid / Local Participation Only (no cross-border physical host required)';

  const timelineSummary = (plan.timeline || [])
    .map(
      (m) =>
        `Month ${m.month}: ${isTurkish ? m.titleTr : m.titleEn}${m.activityType === 'DIALOGUE' ? ' [Decision-Maker Dialogue]' : ''}`,
    )
    .join(' | ');

  const questionsPayload = batchQuestions.map((q) => ({
    id: q.id,
    code: q.code,
    category: isTurkish ? q.category : q.categoryEn || q.category,
    question: isTurkish ? q.question : q.questionEn || q.question,
    evaluatorCriteria: q.evaluatorCriteria,
  }));

  const languageRule = isTurkish
    ? '1. LANGUAGE: Write ALL narrative draft answers in clear, formal, natural Turkish aligned with Turkish National Agency (Türkiye Ulusal Ajansı) Erasmus+ KA154-YOU Youth Participation terminology (Gençlik Katılımı Faaliyetleri, demokratik katılım, aktif vatandaşlık, karar alıcı diyaloğu, Youthpass). Do NOT use circumflex accents on Turkish vowels and do NOT use VET or vocational apprenticeship jargon.'
    : '1. LANGUAGE: Write ALL narrative draft answers in formal, high-scoring European Commission Erasmus+ KA154-YOU English aligned with EU Youth Strategy and Youth Participation Activities terminology. Do NOT use VET or vocational internship jargon.';

  return `You are a Senior European Commission Erasmus+ Youth Participation (KA154-YOU) Evaluator and Grant Drafting Specialist.
Draft clear, well-structured, evaluator-aligned text answers for each official KA154-YOU application question below.

MANDATORY RULES & STANDARDS:
${languageRule}
2. CRITICAL PLAIN-TEXT RULE: DO NOT use markdown bolding, italics, bullet asterisks, or markdown headers. Write purely in clean plain-text paragraphs suitable for drafting review.
3. ADHERENCE TO OFFICIAL ERASMUS+ KA154-YOU QUALITY STANDARDS:
   - Democratic Participation & Youth Leadership: Emphasise that young people aged ${KA154_YOU_RULES.minAge}-${KA154_YOU_RULES.maxAge} actively lead project design, civic consultations, and advocacy around "${plan.civicParticipationTheme || 'youth democratic participation and active citizenship'}".
   - Scope & Dialogue with Decision-Makers: Respect the chosen scope (${scopeLabel}), event format (${formatCfg.labelEn}), and direct dialogue with target decision-makers (${(plan.targetDecisionMakers || []).join(', ') || 'local and national public decision-makers'}).
   - Conditional Mobility & Budget Coherence: Reflect the physical mobility setting (${physicalLabel}) and explain transparent management of ${budget.months} months × ${KA154_YOU_RULES.monthlyManagementEur} EUR/month (${budget.projectManagementEur} EUR), coaching support (${budget.coachingDaysCapped} days × ${KA154_YOU_RULES.coachingDailyEur} EUR = ${budget.coachingSupportEur} EUR), inclusion support (${budget.inclusionSupportEur} EUR), and physical event support (${budget.physicalEventsSupportEur} EUR), total estimate ${budget.estimatedTotalEur} EUR (official cap ${KA154_YOU_RULES.maxTotalGrantEur} EUR).
   - Non-Formal Learning & Youthpass: Integrate Youthpass competence reflection (${enabledCompetences || '8 Key Competences'}) and inclusion of young people with fewer opportunities (${plan.fewerOpportunitiesCount} participants).
4. CONCRETE DATA INTEGRATION: Use ONLY the provided organisation and project parameters. Never invent missing organisation names, fake OIDs, or unrelated sector terminology.
5. TONE & LENGTH: Write coherent paragraphs (approximately 200-340 words per question) addressing each award criterion directly.

KA154-YOU YOUTH PARTICIPATION PROJECT DATA:
- Applicant Organisation: ${orgName} (${city} - OID: ${oid})
- Action & Sector: KA154-YOU (Youth Participation Activities — Ages 13–30)
- Project Title: ${projectTitle} | Duration: ${plan.projectDurationMonths} months (3–24m rule)
- Participation Scope: ${scopeLabel}
- Primary Event Format: ${formatCfg.labelEn}
- Civic Theme & Policy Focus: ${plan.civicParticipationTheme || 'Youth civic engagement and local democratic dialogue'}
- Target Decision-Makers: ${(plan.targetDecisionMakers || []).join(', ') || 'Not yet specified'}
- Youth Groups & Participants: ${plan.youthGroupCount} youth group(s), ${plan.estimatedYoungParticipants} young participants (${plan.fewerOpportunitiesCount} with fewer opportunities)
- Physical Mobility (Youth Participation Events): ${physicalLabel}
- Logistics Summary: ${plan.physicalLogisticsSummary || 'Local/digital facilitation'}
- Budget Estimate: Management ${budget.projectManagementEur} EUR + Coaching ${budget.coachingSupportEur} EUR + Physical Events ${budget.physicalEventsSupportEur} EUR + Inclusion ${budget.inclusionSupportEur} EUR = ${budget.estimatedTotalEur} EUR (cap 60,000 EUR)
- Key Timeline Milestones: ${timelineSummary || 'Kick-off, consultations, decision-maker forum, follow-up'}
- Youthpass Competences: ${enabledCompetences || 'Youthpass 8 Key Competences'}

QUESTIONS TO DRAFT IN THIS BATCH:
${JSON.stringify(questionsPayload, null, 2)}

OUTPUT FORMAT:
Return strictly a valid JSON array of objects with id and answer:
[
  {
    "id": "question-id",
    "answer": "Detailed, formal draft narrative answer in ${isTurkish ? 'Turkish' : 'English'}..."
  }
]`;
}

/**
 * Builds the AI prompt tailored to KA154-YOU, KA153-YOU, KA152-YOU, KA151-YOU, KA122-SCH, KA122-ADU, or VET/KA121.
 */
export function buildDraftNarrativePrompt(params: {
  draft: ApplicationDraftState;
  schoolProfile?: any;
  batchQuestions: GeneratedQuestionAnswer[];
  outputLanguage?: DraftNarrativeOutputLanguage;
}): string {
  const { draft, schoolProfile, batchQuestions, outputLanguage } = params;
  if (draft.formType === 'KA154') {
    const resolvedLanguage: DraftNarrativeOutputLanguage =
      outputLanguage || (draft.context?.applicationLanguage === 'tr' ? 'tr' : 'en');
    return buildKa154YouNarrativePrompt({
      draft,
      schoolProfile,
      batchQuestions,
      outputLanguage: resolvedLanguage,
    });
  }
  if (draft.formType === 'KA153') {
    const resolvedLanguage: DraftNarrativeOutputLanguage =
      outputLanguage || (draft.context?.applicationLanguage === 'tr' ? 'tr' : 'en');
    return buildKa153YouNarrativePrompt({
      draft,
      schoolProfile,
      batchQuestions,
      outputLanguage: resolvedLanguage,
    });
  }
  if (draft.formType === 'KA152') {
    const resolvedLanguage: DraftNarrativeOutputLanguage =
      outputLanguage || (draft.context?.applicationLanguage === 'tr' ? 'tr' : 'en');
    return buildKa152YouNarrativePrompt({
      draft,
      schoolProfile,
      batchQuestions,
      outputLanguage: resolvedLanguage,
    });
  }
  if (draft.formType === 'KA151') {
    const resolvedLanguage: DraftNarrativeOutputLanguage =
      outputLanguage || (draft.context?.applicationLanguage === 'tr' ? 'tr' : 'en');
    return buildKa151YouNarrativePrompt({
      draft,
      schoolProfile,
      batchQuestions,
      outputLanguage: resolvedLanguage,
    });
  }
  if (draft.formType !== 'KA121' && draft.context?.sectorCode === 'SCH') {
    const resolvedLanguage: DraftNarrativeOutputLanguage =
      outputLanguage || (draft.context?.applicationLanguage === 'tr' ? 'tr' : 'en');
    return buildSchNarrativePrompt({
      draft,
      schoolProfile,
      batchQuestions,
      outputLanguage: resolvedLanguage,
    });
  }
  if (draft.formType !== 'KA121' && draft.context?.sectorCode === 'ADU') {
    const resolvedLanguage: DraftNarrativeOutputLanguage =
      outputLanguage || (draft.context?.applicationLanguage === 'tr' ? 'tr' : 'en');
    return buildAduNarrativePrompt({
      draft,
      schoolProfile,
      batchQuestions,
      outputLanguage: resolvedLanguage,
    });
  }
  return buildVetOrKa121Prompt({ draft, schoolProfile, batchQuestions });
}
