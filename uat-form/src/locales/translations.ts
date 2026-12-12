import type { LinguisticPeriod } from '../types/uat';

export type Lang = 'en' | 'tl';

export const translations = {
  en: {
    // Header & Intro
    appTitle: 'User Acceptance Testing (UAT): Historical Filipino Text Interpretation',
    appSubtitle: 'This survey is part of the User Acceptance Testing (UAT) for the BS Computer Science thesis:',
    thesisTitle: 'Fine-tuning a Large Language Model with Quantized Low-Ranked Adaptation (QLoRA) for Philippine Historical Text Interpretation',
    thesisAuthors: 'By: Troy Andrei A. Paytan & Daphne Angel T. Vizmanos',
    thesisInstitution: 'Mapúa University, 2026',
    thesisNote:
      'Model evaluated: Gemma 2 SEA-LION 9B fine-tuned with QLoRA across three linguistic periods — Tagalog (pre-1959), Pilipino (1959–1986), and Filipino (1987–present). You will evaluate 3 sampled passages (1 per period) and complete an overall UAT assessment.',

    // Part 1: Participant Info
    part1Title: 'Part 1: Participant Information',
    part1Help: 'Used to verify the qualification of UAT participants (Filipino literature students and teachers).',
    fullNameLabel: 'Name or Alias',
    fullNamePlaceholder: 'e.g., Juan Dela Cruz',
    roleLabel: 'Role',
    roleStudent: 'Student (Estudyante)',
    roleTeacher: 'Teacher (Guro)',
    affiliationLabel: 'School or Institution',
    affiliationPlaceholder: 'e.g., Mapúa University',
    litBgLabel: 'Have you taken or taught at least one course related to historical Philippine literature?',
    yesOption: 'Yes (Oo)',
    noOption: 'No (Hindi)',
    beginButton: 'Begin UAT Evaluation',
    resumeNotice: 'Saved progress was restored automatically.',

    // Progress & Navigation
    passageBadge: 'Passage',
    progressLabel: 'Progress',
    ofLabel: 'of',
    btnPrevious: 'Previous',
    btnNext: 'Next Passage',
    btnProceedUat: 'Proceed to Overall UAT',
    btnProceedReport: 'Review & Sign Report',
    btnBackToPassages: 'Back to Last Passage',
    btnBackToUat: 'Back to Overall UAT',

    // Part 2: Passage Evaluation
    part2Heading: 'Part 2: Passage Interpretation Evaluation',
    originalTextLabel: 'Original Historical Text',
    modernTranslationLabel: 'Fine-Tuned Model Interpretation',
    glossaryLabel: 'Notes & Glossary (Paliwanag)',
    evaluationCriteriaTitle: 'Passage Evaluation Criteria',
    averageScoreLabel: 'Average Score',

    // Period Labels
    periodTagalog: 'Tagalog (Pre-1959)',
    periodPilipino: 'Pilipino (1959–1986)',
    periodFilipino: 'Filipino (1987–Present)',

    // Likert Labels (Passage)
    likert1: 'Very Poor',
    likert2: 'Poor',
    likert3: 'Acceptable',
    likert4: 'Good',
    likert5: 'Excellent',

    // Passage Criteria
    criteriaLinguisticLabel: 'Linguistic Accuracy',
    criteriaLinguisticDesc: 'Are the vocabulary and grammar of the modern Filipino interpretation accurate?',
    criteriaCulturalLabel: 'Cultural Authenticity',
    criteriaCulturalDesc: 'Are cultural nuances, idioms, and historical context faithfully preserved?',
    criteriaComprehensibilityLabel: 'Comprehensibility',
    criteriaComprehensibilityDesc: 'Is the interpretation clear, natural, and easy to understand for a modern Filipino reader?',
    criteriaCompletenessLabel: 'Completeness',
    criteriaCompletenessDesc: 'Does it cover all important meanings and details from the original passage?',

    // Error Analysis
    errorTitle: 'Error Analysis Required',
    errorSubtitlePrefix: 'Average score',
    errorSubtitleSuffix: 'is below 3.00. Please identify at least one error category present:',
    errorLinguisticLabel: 'Linguistic Error',
    errorLinguisticDesc: 'Incorrect vocabulary meaning or grammatical misinterpretation.',
    errorCulturalLabel: 'Cultural Misrepresentation',
    errorCulturalDesc: 'Inappropriate context or historical/cultural inaccuracy.',
    errorComprehensibilityLabel: 'Comprehensibility Issue',
    errorComprehensibilityDesc: 'Still overly complex, awkward, or unclear in modern Filipino.',
    errorTemporalLabel: 'Temporal Misalignment',
    errorTemporalDesc: 'Anachronistic wording or interpretation mismatched to the linguistic period.',
    errorNotesLabel: 'Additional Error Notes (Optional)',
    errorNotesPlaceholder: 'Describe specific translation, cultural, or linguistic issues...',

    // Part 3: Overall UAT
    part3Title: 'Part 3: Overall Acceptance & Usability (UAT)',
    part3Subtitle: 'Rate your overall experience with the fine-tuned model across all three linguistic periods.',
    uatUsabilityLabel: 'Ease of Use / Usability',
    uatUsabilityDesc: 'How easy and intuitive was it to read and use the model’s interpretations?',
    uatUsabilityLow: 'Very Difficult',
    uatUsabilityHigh: 'Very Easy',
    uatReadabilityLabel: 'Readability & Clarity',
    uatReadabilityDesc: 'How clear, fluent, and natural were the modern Filipino interpretations?',
    uatReadabilityLow: 'Hard to Read',
    uatReadabilityHigh: 'Very Clear & Natural',
    uatEducationalLabel: 'Educational Utility',
    uatEducationalDesc: 'How helpful is this system for studying or teaching historical Philippine literature?',
    uatEducationalLow: 'Not Useful',
    uatEducationalHigh: 'Very Useful',
    uatSatisfactionLabel: 'Overall Satisfaction',
    uatSatisfactionDesc: 'Overall, how satisfied are you with the quality of the interpretations?',
    uatSatisfactionLow: 'Very Dissatisfied',
    uatSatisfactionHigh: 'Very Satisfied',
    qualitativeLabel: 'Qualitative Feedback (Optional)',
    qualitativePlaceholder: 'Share strengths, cultural preservation observations, or areas for improvement...',
    uatScale1: '1',
    uatScale2: '2',
    uatScale3: '3',
    uatScale4: '4',
    uatScale5: '5',

    // Signature Pad
    signaturePlaceholder: 'Sign here',
    signatureClear: 'Clear Signature',

    // Document & Certification
    docMainTitle: 'User Acceptance Testing (UAT) Report',
    docDate: 'Date',
    docPassagesEvaluated: 'Passages Evaluated',
    docSection1: 'I. Participant Information',
    docName: 'Name / Alias',
    docRole: 'Role',
    docAffiliation: 'School / Institution',
    docLitBg: 'Historical Literature Background',
    docSection2: 'II. Summary Metrics & Overall UAT Ratings',
    docMetric: 'Metric',
    docValue: 'Score',
    docPassageMean: 'Overall Passage Mean Score',
    docUatMean: 'Overall UAT Mean Score',
    docSection3: 'III. Per-Passage Evaluation Results',
    docPassageId: 'Item ID',
    docPeriod: 'Period',
    docRating: 'Rating',
    docLegendTitle: 'Legend',
    docSection4Error: 'IV. Error Analysis',
    docErrorSummary: 'passages were flagged with errors (average score < 3.00).',
    docColLinguistic: 'Linguistic',
    docColCultural: 'Cultural',
    docColComprehensibility: 'Comprehensibility',
    docColTemporal: 'Temporal',
    docColNotes: 'Notes',
    docQualitativeTitle: 'Qualitative Feedback',
    docCertHeadingWithErrors: 'V. Participant Certification',
    docCertHeadingNoErrors: 'IV. Participant Certification',
    docCertBodyPrefix: 'I, ',
    docCertBodyMiddle: ', hereby certify that I independently reviewed and evaluated the ',
    docCertBodySuffix:
      ' historical Filipino text interpretations presented in this UAT form. The ratings and feedback recorded herein reflect my honest assessment as a participant in this study.',
    btnGeneratingPdf: 'Generating PDF…',
    btnConfirmSubmit: 'Confirm Signature & Submit UAT',
    btnStartNew: 'Start New UAT Session',

    // Submitting & Thank You
    submittingText: 'Submitting UAT evaluation and PDF…',
    submitErrorFallback: 'Could not reach the UAT server. You can retry or download your signed PDF and JSON copy locally so your response is saved.',
    btnRetrySubmit: 'Retry Submission',
    btnDownloadPdf: 'Download Signed PDF',
    btnDownloadJson: 'Download JSON Copy',
    thankYouTitle: 'Thank You!',
    thankYouMessage: 'Your User Acceptance Testing (UAT) evaluation has been successfully recorded.',
    evaluatedBy: 'Submitted by',
  },
  tl: {
    // Header & Intro
    appTitle: 'Sarbey sa Pagtanggap ng Gumagamit (UAT): Interpretasyon ng Makasaysayang Tekstong Filipino',
    appSubtitle: 'Ang sarbey na ito ay bahagi ng User Acceptance Testing (UAT) para sa aming tesis sa BS Computer Science:',
    thesisTitle: 'Fine-tuning a Large Language Model with Quantized Low-Ranked Adaptation (QLoRA) for Philippine Historical Text Interpretation',
    thesisAuthors: 'Nina: Troy Andrei A. Paytan at Daphne Angel T. Vizmanos',
    thesisInstitution: 'Mapúa University, 2026',
    thesisNote:
      'Sinusuring modelo: Gemma 2 SEA-LION 9B na nai-fine-tune gamit ang QLoRA sa tatlong yugto ng wika — Tagalog (bago ang 1959), Pilipino (1959–1986), at Filipino (1987–kasalukuyan). Susuriin mo ang 3 halimbawang sipi (1 sa bawat yugto) at tatapusin ang pangkalahatang ebalwasyon ng UAT.',

    // Part 1: Participant Info
    part1Title: 'Bahagi 1: Impormasyon ng Kalahok',
    part1Help: 'Ginagamit upang matiyak ang kwalipikasyon ng mga kalahok sa UAT (mga estudyante at guro ng panitikang Filipino).',
    fullNameLabel: 'Pangalan o Alyas',
    fullNamePlaceholder: 'hal., Juan Dela Cruz',
    roleLabel: 'Katungkulan',
    roleStudent: 'Estudyante',
    roleTeacher: 'Guro',
    affiliationLabel: 'Paaralan o Institusyon',
    affiliationPlaceholder: 'hal., Mapúa University',
    litBgLabel: 'Nakakuha ka na ba o nakapagturo ng kahit isang kursong may kaugnayan sa makasaysayang panitikang Pilipino?',
    yesOption: 'Oo',
    noOption: 'Hindi',
    beginButton: 'Simulan ang Pagsusuri (UAT)',
    resumeNotice: 'Awtomatikong naibalik ang iyong naka-save na pagsusuri.',

    // Progress & Navigation
    passageBadge: 'Sipi',
    progressLabel: 'Katayuan',
    ofLabel: 'ng',
    btnPrevious: 'Nakaraan',
    btnNext: 'Susunod na Sipi',
    btnProceedUat: 'Magpatuloy sa Pangkalahatang UAT',
    btnProceedReport: 'Suriin at Lagdaan ang Ulat',
    btnBackToPassages: 'Bumalik sa Huling Sipi',
    btnBackToUat: 'Bumalik sa Pangkalahatang UAT',

    // Part 2: Passage Evaluation
    part2Heading: 'Bahagi 2: Mga Halimbawang Sipi Ayon sa Yugto ng Wika',
    originalTextLabel: 'Orihinal na Makasaysayang Teksto',
    modernTranslationLabel: 'Interpretasyon ng Fine-Tuned na Modelo',
    glossaryLabel: 'Paliwanag (Talasalitaan at Tala)',
    evaluationCriteriaTitle: 'Mga Pamantayan sa Pagsusuri ng Sipi',
    averageScoreLabel: 'Average na Marka',

    // Period Labels
    periodTagalog: 'Tagalog (Bago ang 1959)',
    periodPilipino: 'Pilipino (1959–1986)',
    periodFilipino: 'Filipino (1987–Kasalukuyan)',

    // Likert Labels (Passage)
    likert1: 'Napakahina',
    likert2: 'Mababa',
    likert3: 'Katanggap-tanggap',
    likert4: 'Mabuti',
    likert5: 'Napakahusay',

    // Passage Criteria
    criteriaLinguisticLabel: 'Wastong Lingguwistika',
    criteriaLinguisticDesc: 'Tama ba ang bokabularyo at gramatika ng makabagong interpretasyon?',
    criteriaCulturalLabel: 'Kultural na Awtentisidad',
    criteriaCulturalDesc: 'Napangalagaan ba ang mga kultural na detalye at kontekstong pangkasaysayan?',
    criteriaComprehensibilityLabel: 'Kakayahang Maunawaan',
    criteriaComprehensibilityDesc: 'Malinaw at madaling maunawaan ba ang interpretasyon para sa isang modernong mambabasang Filipino?',
    criteriaCompletenessLabel: 'Kabuuan',
    criteriaCompletenessDesc: 'Sapat bang nasaklaw ang lahat ng mahahalagang aspeto at kahulugan ng orihinal na teksto?',

    // Error Analysis
    errorTitle: 'Kinakailangan ng Pagsusuri ng Pagkakamali',
    errorSubtitlePrefix: 'Ang average na marka na',
    errorSubtitleSuffix: 'ay mas mababa sa 3.00. Tukuyin ang hindi bababa sa isang uri ng pagkakamali:',
    errorLinguisticLabel: 'Maling Lingguwistika',
    errorLinguisticDesc: 'Maling kahulugan ng bokabularyo o maling interpretasyon sa gramatika.',
    errorCulturalLabel: 'Maling Kultural na Paglalarawan',
    errorCulturalDesc: 'Hindi angkop na konteksto o mga kamalian sa pangkasaysayang kahulugan.',
    errorComprehensibilityLabel: 'Suliranin sa Pag-unawa',
    errorComprehensibilityDesc: 'Masyado pa ring kumplikado o hindi malinaw ang modernong teksto.',
    errorTemporalLabel: 'Maling Ugnayang Panahon',
    errorTemporalDesc: 'Paggamit ng salita o interpretasyong hindi akma sa panahon (anachronistic).',
    errorNotesLabel: 'Karagdagang Tala ng Pagkakamali (Opsyonal)',
    errorNotesPlaceholder: 'Ilarawan ang partikular na pagkakamali sa salin, kultura, o wika...',

    // Part 3: Overall UAT
    part3Title: 'Bahagi 3: Pangkalahatang Pagtanggap at Kakayahang Magamit (UAT)',
    part3Subtitle: 'Markahan ang iyong pangkalahatang karanasan sa fine-tuned na modelo sa tatlong yugto ng wika.',
    uatUsabilityLabel: 'Dali ng Paggamit / Usability',
    uatUsabilityDesc: 'Gaano kadali at kaayos gamitin at basahin ang mga interpretasyon ng modelo?',
    uatUsabilityLow: 'Napakahirap Gamitin',
    uatUsabilityHigh: 'Napakadaling Gamitin',
    uatReadabilityLabel: 'Kalinawan ng Pagbasa / Readability',
    uatReadabilityDesc: 'Gaano kalinaw, natural, at kaaya-aya basahin ang makabagong interpretasyong Filipino?',
    uatReadabilityLow: 'Napakahirap Basahin',
    uatReadabilityHigh: 'Napakalinaw at Natural',
    uatEducationalLabel: 'Kapakinabangang Pang-edukasyon / Educational Utility',
    uatEducationalDesc: 'Gaano ito nakatutulong sa pag-aaral o pagtuturo ng makasaysayang panitikang Pilipino?',
    uatEducationalLow: 'Hindi Kapaki-pakinabang',
    uatEducationalHigh: 'Lubhang Kapaki-pakinabang',
    uatSatisfactionLabel: 'Pangkalahatang Kasiyahan / Overall Satisfaction',
    uatSatisfactionDesc: 'Sa pangkalahatan, gaano ka nasisiyahan sa kalidad ng mga interpretasyon?',
    uatSatisfactionLow: 'Lubhang Hindi Nasisiyahan',
    uatSatisfactionHigh: 'Lubhang Nasisiyahan',
    qualitativeLabel: 'Kwalitatibong Puna (Opsyonal)',
    qualitativePlaceholder: 'Mga kalakasan, pagpapanatili ng kulturang Pilipino, o mga aspetong maaari pang pagbutihin...',
    uatScale1: '1',
    uatScale2: '2',
    uatScale3: '3',
    uatScale4: '4',
    uatScale5: '5',

    // Signature Pad
    signaturePlaceholder: 'Lumagda rito',
    signatureClear: 'Burahin ang Lagda',

    // Document & Certification
    docMainTitle: 'Ulat ng Pagsusuri sa Pagtanggap ng Gumagamit (UAT)',
    docDate: 'Petsa',
    docPassagesEvaluated: 'Mga Siping Sinuri',
    docSection1: 'I. Impormasyon ng Kalahok',
    docName: 'Pangalan / Alyas',
    docRole: 'Katungkulan',
    docAffiliation: 'Paaralan / Institusyon',
    docLitBg: 'Karanasan sa Makasaysayang Panitikan',
    docSection2: 'II. Buod ng Sukatan at Pangkalahatang UAT',
    docMetric: 'Sukatan',
    docValue: 'Marka',
    docPassageMean: 'Pangkalahatang Average sa mga Sipi',
    docUatMean: 'Pangkalahatang Average sa UAT',
    docSection3: 'III. Resulta sa Bawat Sipi',
    docPassageId: 'Sipi ID',
    docPeriod: 'Panahon',
    docRating: 'Pasiya',
    docLegendTitle: 'Katangian',
    docSection4Error: 'IV. Pagsusuri ng Pagkakamali',
    docErrorSummary: 'sipi ang nakitaan ng pagkakamali (average na marka < 3.00).',
    docColLinguistic: 'Lingguwistika',
    docColCultural: 'Kultura',
    docColComprehensibility: 'Pag-unawa',
    docColTemporal: 'Panahon',
    docColNotes: 'Mga Tala',
    docQualitativeTitle: 'Kwalitatibong Puna',
    docCertHeadingWithErrors: 'V. Pagpapatunay ng Kalahok',
    docCertHeadingNoErrors: 'IV. Pagpapatunay ng Kalahok',
    docCertBodyPrefix: 'Ako, si ',
    docCertBodyMiddle: ', ay nagpapatunay na aking independiyenteng sinuri at tinasa ang ',
    docCertBodySuffix:
      ' interpretasyon ng makasaysayang tekstong Filipino na ipinakita sa UAT form na ito. Ang mga marka at puna na nakapaloob dito ay kumakatawan sa aking matapat na pagtatasa bilang kalahok sa pag-aaral na ito.',
    btnGeneratingPdf: 'Binubuo ang PDF…',
    btnConfirmSubmit: 'Kumpirmahin ang Lagda at Isumite',
    btnStartNew: 'Magsimula ng Bagong UAT',

    // Submitting & Thank You
    submittingText: 'Ipinapadala ang pagsusuri ng UAT at PDF…',
    submitErrorFallback: 'Hindi makakonekta sa server ng UAT. Maaari mong subukang muli o i-download ang iyong nilagdaang PDF at JSON na kopya upang mapanatili ang iyong sagot.',
    btnRetrySubmit: 'Isumiteng Muli',
    btnDownloadPdf: 'I-download ang Nilagdaang PDF',
    btnDownloadJson: 'I-download ang JSON na Kopya',
    thankYouTitle: 'Maraming Salamat!',
    thankYouMessage: 'Naitala na ang iyong sagot sa User Acceptance Testing (UAT).',
    evaluatedBy: 'Isinumite ni',
  },
} as const;

export const getLikertLabel = (score: number, lang: Lang): string => {
  const rounded = Math.round(score);
  const key = `likert${rounded}` as 'likert1' | 'likert2' | 'likert3' | 'likert4' | 'likert5';
  return translations[lang][key] || '—';
};

export const getPeriodLabel = (period: LinguisticPeriod, lang: Lang): string => {
  switch (period) {
    case 'tagalog':
      return translations[lang].periodTagalog;
    case 'pilipino':
      return translations[lang].periodPilipino;
    case 'filipino':
      return translations[lang].periodFilipino;
  }
};
