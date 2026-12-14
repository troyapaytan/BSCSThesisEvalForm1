import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ClipboardCheck,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  RotateCcw,
  Download,
  FileJson,
  Sparkles,
} from 'lucide-react';
import {
  type SurveyItem,
  type ParticipantInfo,
  type EvaluationScores,
  type ErrorAnalysisData,
  type PassageEvaluation,
  type OverallUatRatings,
  type UatSubmissionPayload,
  PASSAGE_CRITERIA_KEYS,
} from './types/uat';
import {
  sampleUatPassages,
  submitUatResults,
  downloadBlob,
  downloadJson,
} from './services/api';
import SentenceCard from './components/SentenceCard';
import LikertScale from './components/LikertScale';
import ErrorAnalysis from './components/ErrorAnalysis';
import ProgressBar from './components/ProgressBar';
import UatDocument from './components/UatDocument';
import { translations, type Lang } from './locales/translations';
import './App.css';

const STORAGE_KEY = 'thesis_uat_form_state_v5';

const INITIAL_PARTICIPANT: ParticipantInfo = {
  name: '',
  role: '',
  affiliation: '',
  hasLiteratureBackground: '',
};

const INITIAL_SCORES: EvaluationScores = {
  linguisticAccuracy: 0,
  culturalAuthenticity: 0,
  comprehensibility: 0,
  completeness: 0,
};

const INITIAL_ERROR: ErrorAnalysisData = {
  linguisticError: false,
  culturalMisrepresentation: false,
  comprehensibilityIssue: false,
  temporalMisalignment: false,
  notes: '',
};

const INITIAL_UAT: OverallUatRatings = {
  usability: 0,
  readability: 0,
  educationalUtility: 0,
  overallSatisfaction: 0,
  qualitativeFeedback: '',
};

type Phase = 'info' | 'evaluation' | 'uat' | 'summary' | 'submitting' | 'thankyou';

interface SavedState {
  lang: Lang;
  phase: Phase;
  participant: ParticipantInfo;
  passages: SurveyItem[];
  currentIndex: number;
  scores: EvaluationScores;
  errorData: ErrorAnalysisData;
  evaluations: PassageEvaluation[];
  uatRatings: OverallUatRatings;
}

function loadSavedState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedState;
    if (!parsed || typeof parsed !== 'object') return null;
    // Never resume directly into submitting phase
    if (parsed.phase === 'submitting') {
      parsed.phase = 'summary';
    }
    return parsed;
  } catch {
    return null;
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [lang, setLang] = useState<Lang>(saved?.lang ?? 'tl');
  const [phase, setPhase] = useState<Phase>(saved?.phase ?? 'info');
  const [participant, setParticipant] = useState<ParticipantInfo>(
    saved?.participant ?? INITIAL_PARTICIPANT,
  );
  const [passages, setPassages] = useState<SurveyItem[]>(saved?.passages ?? []);
  const [currentIndex, setCurrentIndex] = useState<number>(saved?.currentIndex ?? 0);
  const [scores, setScores] = useState<EvaluationScores>(saved?.scores ?? INITIAL_SCORES);
  const [errorData, setErrorData] = useState<ErrorAnalysisData>(
    saved?.errorData ?? INITIAL_ERROR,
  );
  const [evaluations, setEvaluations] = useState<PassageEvaluation[]>(
    saved?.evaluations ?? [],
  );
  const [uatRatings, setUatRatings] = useState<OverallUatRatings>(
    saved?.uatRatings ?? INITIAL_UAT,
  );

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [lastPayload, setLastPayload] = useState<UatSubmissionPayload | null>(null);

  const t = translations[lang];

  // Autosave to localStorage
  useEffect(() => {
    if (phase === 'thankyou') {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const stateToSave: SavedState = {
      lang,
      phase,
      participant,
      passages,
      currentIndex,
      scores,
      errorData,
      evaluations,
      uatRatings,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang, phase, participant, passages, currentIndex, scores, errorData, evaluations, uatRatings]);

  // Scroll to top when changing passages or phases
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentIndex, phase]);

  // Passage scoring computations
  const averageScore = useMemo(() => {
    const vals = Object.values(scores).filter((v) => v > 0);
    if (vals.length === 0) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }, [scores]);

  const allScored = Object.values(scores).every((v) => v > 0);
  const showErrorAnalysis = allScored && averageScore < 3.0;
  const hasAnyError = Object.entries(errorData)
    .filter(([k]) => k !== 'notes')
    .some(([, v]) => v === true);

  const canSubmitPassage = allScored && (!showErrorAnalysis || hasAnyError);

  const canStart =
    participant.name.trim().length > 0 &&
    participant.role !== '' &&
    participant.affiliation.trim().length > 0 &&
    participant.hasLiteratureBackground !== '';

  const canFinishUat =
    uatRatings.usability > 0 &&
    uatRatings.readability > 0 &&
    uatRatings.educationalUtility > 0 &&
    uatRatings.overallSatisfaction > 0;

  // Start UAT (sample 3 passages if not already sampled)
  const handleStart = useCallback(() => {
    const activePassages = passages.length > 0 ? passages : sampleUatPassages();
    setPassages(activePassages);
    setCurrentIndex(0);
    setPhase('evaluation');
  }, [passages]);

  // Submit current passage & advance
  const handleNextPassage = useCallback(() => {
    const item = passages[currentIndex];
    if (!item) return;

    const evaluation: PassageEvaluation = {
      item,
      scores: { ...scores },
      averageScore: Number(averageScore.toFixed(2)),
      errorAnalysis: showErrorAnalysis ? { ...errorData } : undefined,
      timestamp: new Date().toISOString(),
    };

    const nextEvals = [...evaluations];
    nextEvals[currentIndex] = evaluation;
    setEvaluations(nextEvals);

    if (currentIndex < passages.length - 1) {
      const nextIdx = currentIndex + 1;
      const existingNext = nextEvals[nextIdx];
      setScores(existingNext ? existingNext.scores : INITIAL_SCORES);
      setErrorData(existingNext?.errorAnalysis ?? INITIAL_ERROR);
      setCurrentIndex(nextIdx);
    } else {
      setPhase('uat');
    }
  }, [passages, currentIndex, scores, averageScore, showErrorAnalysis, errorData, evaluations]);

  // Go back to previous passage
  const handlePrevPassage = useCallback(() => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      const prevEval = evaluations[prevIdx];
      setScores(prevEval ? prevEval.scores : INITIAL_SCORES);
      setErrorData(prevEval?.errorAnalysis ?? INITIAL_ERROR);
      setCurrentIndex(prevIdx);
    } else {
      setPhase('info');
    }
  }, [currentIndex, evaluations]);

  // Back from Bahagi 3 to last passage
  const handleBackToLastPassage = useCallback(() => {
    const lastIdx = Math.max(0, passages.length - 1);
    const lastEval = evaluations[lastIdx];
    setScores(lastEval ? lastEval.scores : INITIAL_SCORES);
    setErrorData(lastEval?.errorAnalysis ?? INITIAL_ERROR);
    setCurrentIndex(lastIdx);
    setPhase('evaluation');
  }, [passages.length, evaluations]);

  // Build submission payload
  const buildPayload = useCallback(
    (pdfBase64?: string): UatSubmissionPayload => {
      const total = evaluations.length;
      const passageMean =
        total > 0 ? evaluations.reduce((sum, e) => sum + e.averageScore, 0) / total : 0;
      const uatMean =
        (uatRatings.usability +
          uatRatings.readability +
          uatRatings.educationalUtility +
          uatRatings.overallSatisfaction) /
        4;

      return {
        participant,
        evaluations,
        uatRatings,
        summary: {
          passageMeanScore: Number(passageMean.toFixed(2)),
          uatMeanScore: Number(uatMean.toFixed(2)),
          flaggedPassagesCount: evaluations.filter((e) => e.errorAnalysis).length,
          sampledItemIds: passages.map((p) => p.id),
        },
        submittedAt: new Date().toISOString(),
        ...(pdfBase64 ? { pdfFile: pdfBase64 } : {}),
      };
    },
    [participant, evaluations, uatRatings, passages],
  );

  // Sign and submit with PDF
  const handleSignAndSubmit = useCallback(
    async (blob: Blob) => {
      setPdfBlob(blob);
      setPhase('submitting');
      setSubmitError(null);
      try {
        const base64 = await blobToBase64(blob);
        const payload = buildPayload(base64);
        setLastPayload(payload);
        await submitUatResults(payload);
        localStorage.removeItem(STORAGE_KEY);
        setPhase('thankyou');
      } catch (err) {
        const fallbackPayload = buildPayload();
        setLastPayload(fallbackPayload);
        setSubmitError(err instanceof Error ? err.message : t.submitErrorFallback);
      }
    },
    [buildPayload, t.submitErrorFallback],
  );

  // Retry submission
  const handleRetrySubmit = useCallback(async () => {
    if (!pdfBlob) return;
    setSubmitError(null);
    try {
      const base64 = await blobToBase64(pdfBlob);
      const payload = buildPayload(base64);
      setLastPayload(payload);
      await submitUatResults(payload);
      localStorage.removeItem(STORAGE_KEY);
      setPhase('thankyou');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : t.submitErrorFallback);
    }
  }, [pdfBlob, buildPayload, t.submitErrorFallback]);

  // Reset everything
  const handleRestart = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setPhase('info');
    setParticipant(INITIAL_PARTICIPANT);
    setPassages([]);
    setCurrentIndex(0);
    setScores(INITIAL_SCORES);
    setErrorData(INITIAL_ERROR);
    setEvaluations([]);
    setUatRatings(INITIAL_UAT);
    setSubmitError(null);
    setPdfBlob(null);
    setLastPayload(null);
  }, []);

  const updateScore = useCallback((key: keyof EvaluationScores, value: number) => {
    setScores((prev) => ({ ...prev, [key]: value }));
  }, []);

  const safeFilenameBase = useMemo(() => {
    const clean = participant.name.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
    return `uat_${clean || 'participant'}`;
  }, [participant.name]);

  const criterionLabel = (key: keyof EvaluationScores) => {
    switch (key) {
      case 'linguisticAccuracy':
        return t.criteriaLinguisticLabel;
      case 'culturalAuthenticity':
        return t.criteriaCulturalLabel;
      case 'comprehensibility':
        return t.criteriaComprehensibilityLabel;
      case 'completeness':
        return t.criteriaCompletenessLabel;
    }
  };

  const criterionDesc = (key: keyof EvaluationScores) => {
    switch (key) {
      case 'linguisticAccuracy':
        return t.criteriaLinguisticDesc;
      case 'culturalAuthenticity':
        return t.criteriaCulturalDesc;
      case 'comprehensibility':
        return t.criteriaComprehensibilityDesc;
      case 'completeness':
        return t.criteriaCompletenessDesc;
    }
  };

  const renderLanguageSwitcher = () => (
    <div className="language-selector no-print">
      <button
        type="button"
        className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
        onClick={() => setLang('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-btn ${lang === 'tl' ? 'active' : ''}`}
        onClick={() => setLang('tl')}
      >
        TL
      </button>
    </div>
  );

  // PHASE 1: Participant Info (Bahagi 1)
  if (phase === 'info') {
    return (
      <div className="app-container">
        {renderLanguageSwitcher()}
        <header className="app-header">
          <div className="app-logo">
            <ClipboardCheck size={28} />
          </div>
          <h1 className="app-title">{t.appTitle}</h1>
          <p className="app-subtitle">{t.appSubtitle}</p>
          <div className="thesis-info">
            <p className="thesis-title">{t.thesisTitle}</p>
            <p className="thesis-authors">{t.thesisAuthors}</p>
            <p className="thesis-institution">{t.thesisInstitution}</p>
            <div className="thesis-note">{t.thesisNote}</div>
          </div>
        </header>

        <div className="evaluator-form">
          <h3>{t.part1Title}</h3>
          <p className="form-help-text">{t.part1Help}</p>

          <div className="form-group">
            <label className="form-label" htmlFor="uat-name">
              {t.fullNameLabel}
            </label>
            <input
              id="uat-name"
              className="form-input"
              type="text"
              placeholder={t.fullNamePlaceholder}
              value={participant.name}
              onChange={(e) => setParticipant((prev) => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <span className="form-label">{t.roleLabel}</span>
            <div className="radio-pill-group">
              {(['Estudyante', 'Guro'] as const).map((role) => (
                <label
                  key={role}
                  className={`radio-pill ${participant.role === role ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="participant-role"
                    value={role}
                    checked={participant.role === role}
                    onChange={() => setParticipant((prev) => ({ ...prev, role }))}
                  />
                  <span>{role === 'Estudyante' ? t.roleStudent : t.roleTeacher}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="uat-affiliation">
              {t.affiliationLabel}
            </label>
            <input
              id="uat-affiliation"
              className="form-input"
              type="text"
              placeholder={t.affiliationPlaceholder}
              value={participant.affiliation}
              onChange={(e) =>
                setParticipant((prev) => ({ ...prev, affiliation: e.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <span className="form-label">{t.litBgLabel}</span>
            <div className="radio-pill-group">
              {(['Oo', 'Hindi'] as const).map((ans) => (
                <label
                  key={ans}
                  className={`radio-pill ${
                    participant.hasLiteratureBackground === ans ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="lit-background"
                    value={ans}
                    checked={participant.hasLiteratureBackground === ans}
                    onChange={() =>
                      setParticipant((prev) => ({ ...prev, hasLiteratureBackground: ans }))
                    }
                  />
                  <span>{ans === 'Oo' ? t.yesOption : t.noOption}</span>
                </label>
              ))}
            </div>
          </div>

          <button className="btn-primary" disabled={!canStart} onClick={handleStart}>
            {t.beginButton}
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // PHASE 3: Overall UAT Acceptance & Usability (Bahagi 3)
  if (phase === 'uat') {
    const uatItems = [
      {
        key: 'usability' as const,
        label: t.uatUsabilityLabel,
        description: t.uatUsabilityDesc,
        customLabels: [t.uatUsabilityLow, '2', '3', '4', t.uatUsabilityHigh] as [
          string,
          string,
          string,
          string,
          string,
        ],
      },
      {
        key: 'readability' as const,
        label: t.uatReadabilityLabel,
        description: t.uatReadabilityDesc,
        customLabels: [t.uatReadabilityLow, '2', '3', '4', t.uatReadabilityHigh] as [
          string,
          string,
          string,
          string,
          string,
        ],
      },
      {
        key: 'educationalUtility' as const,
        label: t.uatEducationalLabel,
        description: t.uatEducationalDesc,
        customLabels: [t.uatEducationalLow, '2', '3', '4', t.uatEducationalHigh] as [
          string,
          string,
          string,
          string,
          string,
        ],
      },
      {
        key: 'overallSatisfaction' as const,
        label: t.uatSatisfactionLabel,
        description: t.uatSatisfactionDesc,
        customLabels: [t.uatSatisfactionLow, '2', '3', '4', t.uatSatisfactionHigh] as [
          string,
          string,
          string,
          string,
          string,
        ],
      },
    ];

    return (
      <div className="app-container">
        {renderLanguageSwitcher()}
        <header className="app-header">
          <div className="app-logo">
            <Sparkles size={28} />
          </div>
          <h1 className="app-title">{t.part3Title}</h1>
          <p className="app-subtitle">{t.part3Subtitle}</p>
        </header>

        <ProgressBar
          current={passages.length + 1}
          total={passages.length + 1}
          lang={lang}
          labelOverride={t.part3Title}
        />

        <div className="evaluation-page">
          <div className="likert-grid">
            {uatItems.map((item) => (
              <LikertScale
                key={item.key}
                criterionKey={item.key}
                label={item.label}
                description={item.description}
                value={uatRatings[item.key]}
                onChange={(val) => setUatRatings((prev) => ({ ...prev, [item.key]: val }))}
                lang={lang}
                customLabels={item.customLabels}
              />
            ))}
          </div>

          <div className="qualitative-card">
            <label className="form-label" htmlFor="uat-qualitative">
              {t.qualitativeLabel}
            </label>
            <textarea
              id="uat-qualitative"
              className="qualitative-textarea"
              placeholder={t.qualitativePlaceholder}
              rows={4}
              value={uatRatings.qualitativeFeedback}
              onChange={(e) =>
                setUatRatings((prev) => ({ ...prev, qualitativeFeedback: e.target.value }))
              }
            />
          </div>

          <div className="eval-footer">
            <div className="eval-footer-info">
              {t.part3Title}
            </div>
            <div className="eval-footer-actions">
              <button className="btn-secondary" onClick={handleBackToLastPassage}>
                <ChevronLeft size={16} />
                {t.btnBackToPassages}
              </button>
              <button
                className="btn-next btn-finish"
                disabled={!canFinishUat}
                onClick={() => setPhase('summary')}
              >
                {t.btnProceedReport}
                <CheckCircle size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 4: Summary & Signature Document
  if (phase === 'summary') {
    return (
      <>
        {renderLanguageSwitcher()}
        <UatDocument
          participant={participant}
          evaluations={evaluations}
          uatRatings={uatRatings}
          onBackToUat={() => setPhase('uat')}
          onRestart={handleRestart}
          onSignAndSubmit={handleSignAndSubmit}
          lang={lang}
        />
      </>
    );
  }

  // PHASE 5: Submitting (with local download fallback on error)
  if (phase === 'submitting') {
    return (
      <div className="app-container">
        {renderLanguageSwitcher()}
        <div className="loading-container">
          {submitError ? (
            <>
              <div className="error-icon">
                <AlertCircle size={32} />
              </div>
              <p className="error-message">{submitError}</p>
              <p className="fallback-note">{t.submitErrorFallback}</p>
              <div className="fallback-actions">
                <button className="btn-primary" onClick={handleRetrySubmit}>
                  <RotateCcw size={16} />
                  {t.btnRetrySubmit}
                </button>
                {pdfBlob && (
                  <button
                    className="btn-secondary"
                    onClick={() => downloadBlob(pdfBlob, `${safeFilenameBase}.pdf`)}
                  >
                    <Download size={16} />
                    {t.btnDownloadPdf}
                  </button>
                )}
                {lastPayload && (
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      const cleanPayload = { ...lastPayload };
                      delete cleanPayload.pdfFile;
                      downloadJson(cleanPayload, `${safeFilenameBase}.json`);
                    }}
                  >
                    <FileJson size={16} />
                    {t.btnDownloadJson}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="loading-spinner" />
              <p className="loading-text">{t.submittingText}</p>
            </>
          )}
        </div>
      </div>
    );
  }

  // PHASE 6: Thank You
  if (phase === 'thankyou') {
    return (
      <div className="app-container">
        {renderLanguageSwitcher()}
        <div className="thankyou-container">
          <div className="thankyou-icon">
            <CheckCircle size={48} />
          </div>
          <h1 className="thankyou-title">{t.thankYouTitle}</h1>
          <p className="thankyou-text">{t.thankYouMessage}</p>
          <p className="thankyou-subtext">
            {t.evaluatedBy} <strong>{participant.name}</strong> ({participant.role}) •{' '}
            {participant.affiliation}
          </p>
          <div className="thankyou-actions">
            {pdfBlob && (
              <button
                className="btn-primary thankyou-download"
                onClick={() => downloadBlob(pdfBlob, `${safeFilenameBase}.pdf`)}
              >
                <Download size={16} />
                {t.btnDownloadPdf}
              </button>
            )}
            {lastPayload && (
              <button
                className="btn-secondary"
                onClick={() => {
                  const cleanPayload = { ...lastPayload };
                  delete cleanPayload.pdfFile;
                  downloadJson(cleanPayload, `${safeFilenameBase}.json`);
                }}
              >
                <FileJson size={16} />
                {t.btnDownloadJson}
              </button>
            )}
            <button className="btn-secondary" onClick={handleRestart}>
              <RotateCcw size={16} />
              {t.btnStartNew}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 2: Passage Evaluation (Bahagi 2)
  const currentItem = passages[currentIndex];
  if (!currentItem) {
    return null;
  }

  return (
    <div className="app-container">
      {renderLanguageSwitcher()}
      <header className="app-header">
        <div className="app-logo">
          <ClipboardCheck size={28} />
        </div>
        <h1 className="app-title">{t.part2Heading}</h1>
      </header>

      <ProgressBar current={currentIndex + 1} total={passages.length} lang={lang} />

      <div className="evaluation-page">
        <SentenceCard item={currentItem} lang={lang} />

        <div>
          <h3 className="evaluation-section-title">
            <ClipboardCheck size={18} />
            {t.evaluationCriteriaTitle}
          </h3>
          <div className="likert-grid">
            {PASSAGE_CRITERIA_KEYS.map((key) => (
              <LikertScale
                key={key}
                criterionKey={key}
                label={criterionLabel(key)}
                description={criterionDesc(key)}
                value={scores[key]}
                onChange={(val) => updateScore(key, val)}
                lang={lang}
              />
            ))}
          </div>
        </div>

        {allScored && (
          <div style={{ textAlign: 'center' }}>
            <div
              className={`avg-score-indicator ${
                averageScore >= 4 ? 'good' : averageScore >= 3 ? 'warning' : 'poor'
              }`}
            >
              {t.averageScoreLabel}: {averageScore.toFixed(2)} / 5.00
            </div>
          </div>
        )}

        {showErrorAnalysis && (
          <ErrorAnalysis
            data={errorData}
            onChange={setErrorData}
            averageScore={averageScore}
            lang={lang}
          />
        )}

        <div className="eval-footer">
          <div className="eval-footer-info">
            {t.passageBadge} <strong>{currentItem.id}</strong> • {t.progressLabel}:{' '}
            <strong>{currentIndex + 1}</strong> {t.ofLabel} <strong>{passages.length}</strong>
          </div>
          <div className="eval-footer-actions">
            <button className="btn-secondary" onClick={handlePrevPassage}>
              <ChevronLeft size={16} />
              {t.btnPrevious}
            </button>
            <button
              className={`btn-next ${currentIndex === passages.length - 1 ? 'btn-finish' : ''}`}
              disabled={!canSubmitPassage}
              onClick={handleNextPassage}
            >
              {currentIndex === passages.length - 1 ? (
                <>
                  {t.btnProceedUat}
                  <ArrowRight size={16} />
                </>
              ) : (
                <>
                  {t.btnNext}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
