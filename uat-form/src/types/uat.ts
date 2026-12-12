export type LinguisticPeriod = 'tagalog' | 'pilipino' | 'filipino';

export interface SurveyItem {
  id: string;
  testId?: string;
  sourceFile?: string;
  period: LinguisticPeriod;
  original: string;
  modern: string;
  glossary: string;
}

export interface ParticipantInfo {
  name: string;
  role: '' | 'Estudyante' | 'Guro';
  affiliation: string;
  hasLiteratureBackground: '' | 'Oo' | 'Hindi';
}

export interface EvaluationScores {
  linguisticAccuracy: number;
  culturalAuthenticity: number;
  comprehensibility: number;
  completeness: number;
}

export interface ErrorAnalysisData {
  linguisticError: boolean;
  culturalMisrepresentation: boolean;
  comprehensibilityIssue: boolean;
  temporalMisalignment: boolean;
  notes: string;
}

export interface PassageEvaluation {
  item: SurveyItem;
  scores: EvaluationScores;
  averageScore: number;
  errorAnalysis?: ErrorAnalysisData;
  timestamp: string;
}

export interface OverallUatRatings {
  usability: number;
  readability: number;
  educationalUtility: number;
  overallSatisfaction: number;
  qualitativeFeedback: string;
}

export interface UatSubmissionPayload {
  participant: ParticipantInfo;
  evaluations: PassageEvaluation[];
  uatRatings: OverallUatRatings;
  summary: {
    passageMeanScore: number;
    uatMeanScore: number;
    flaggedPassagesCount: number;
    sampledItemIds: string[];
  };
  submittedAt: string;
  pdfFile?: string;
}

export const PERIOD_COLORS: Record<LinguisticPeriod, string> = {
  tagalog: '#059669',
  pilipino: '#2563eb',
  filipino: '#7c3aed',
};

export const PASSAGE_CRITERIA_KEYS: Array<keyof EvaluationScores> = [
  'linguisticAccuracy',
  'culturalAuthenticity',
  'comprehensibility',
  'completeness',
];

export const UAT_CRITERIA_KEYS: Array<Exclude<keyof OverallUatRatings, 'qualitativeFeedback'>> = [
  'usability',
  'readability',
  'educationalUtility',
  'overallSatisfaction',
];
