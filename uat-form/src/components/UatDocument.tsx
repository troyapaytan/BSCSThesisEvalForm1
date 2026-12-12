import { useRef, useState } from 'react';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import type { PassageEvaluation, ParticipantInfo, OverallUatRatings } from '../types/uat';
import SignaturePad, { type SignaturePadRef } from './SignaturePad';
import { translations, getPeriodLabel, getLikertLabel, type Lang } from '../locales/translations';
import './EvaluationDocument.css';

interface UatDocumentProps {
  participant: ParticipantInfo;
  evaluations: PassageEvaluation[];
  uatRatings: OverallUatRatings;
  onBackToUat: () => void;
  onRestart: () => void;
  onSignAndSubmit: (pdfBlob: Blob) => void;
  lang: Lang;
}

export default function UatDocument({
  participant,
  evaluations,
  uatRatings,
  onBackToUat,
  onRestart,
  onSignAndSubmit,
  lang,
}: UatDocumentProps) {
  const signatureRef = useRef<SignaturePadRef>(null);
  const documentRef = useRef<HTMLDivElement>(null);
  const [hasSig, setHasSig] = useState(false);
  const [staticSigUrl, setStaticSigUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const total = evaluations.length;
  const t = translations[lang];

  const passageMean =
    total > 0 ? evaluations.reduce((sum, e) => sum + e.averageScore, 0) / total : 0;

  const uatMean =
    (uatRatings.usability +
      uatRatings.readability +
      uatRatings.educationalUtility +
      uatRatings.overallSatisfaction) /
    4;

  const criteriaAverages = [
    {
      label: t.criteriaLinguisticLabel,
      avg: total > 0 ? evaluations.reduce((s, e) => s + e.scores.linguisticAccuracy, 0) / total : 0,
    },
    {
      label: t.criteriaCulturalLabel,
      avg: total > 0 ? evaluations.reduce((s, e) => s + e.scores.culturalAuthenticity, 0) / total : 0,
    },
    {
      label: t.criteriaComprehensibilityLabel,
      avg: total > 0 ? evaluations.reduce((s, e) => s + e.scores.comprehensibility, 0) / total : 0,
    },
    {
      label: t.criteriaCompletenessLabel,
      avg: total > 0 ? evaluations.reduce((s, e) => s + e.scores.completeness, 0) / total : 0,
    },
  ];

  const uatRows = [
    { label: t.uatUsabilityLabel, value: uatRatings.usability },
    { label: t.uatReadabilityLabel, value: uatRatings.readability },
    { label: t.uatEducationalLabel, value: uatRatings.educationalUtility },
    { label: t.uatSatisfactionLabel, value: uatRatings.overallSatisfaction },
  ];

  const errorEvals = evaluations
    .map((ev, i) => ({ ev, index: i + 1 }))
    .filter((item) => item.ev.errorAnalysis);

  const currentDate = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'tl-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleConfirmAndSubmit = async () => {
    if (!signatureRef.current || signatureRef.current.isEmpty()) return;
    if (!documentRef.current) return;

    const sigDataURL = signatureRef.current.getDataURL();
    if (!sigDataURL) return;

    setIsGenerating(true);
    setStaticSigUrl(sigDataURL);

    // Wait two frames so React renders the static signature image cleanly before capture
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    try {
      const docEl = documentRef.current;
      const originalStyle = docEl.style.cssText;
      docEl.style.width = '800px';
      docEl.style.maxWidth = '800px';
      docEl.style.overflow = 'visible';

      const canvas = await html2canvas(docEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: 850,
      });

      docEl.style.cssText = originalStyle;

      const imgData = canvas.toDataURL('image/jpeg', 0.85);
      const pageWidth = 210; // A4 width mm
      const pageHeight = 297; // A4 height mm
      const margin = 8;
      const usableWidth = pageWidth - margin * 2;
      const usableHeight = pageHeight - margin * 2;

      const imgAspect = canvas.height / canvas.width;
      const fitWidth = usableWidth;
      const fitHeight = fitWidth * imgAspect;
      const totalPages = Math.max(1, Math.ceil(fitHeight / usableHeight));

      const pdf = new jsPDF('p', 'mm', 'a4');
      for (let page = 0; page < totalPages; page++) {
        if (page > 0) pdf.addPage();
        const yOffset = margin - page * usableHeight;
        pdf.addImage(imgData, 'JPEG', margin, yOffset, fitWidth, fitHeight, undefined, 'FAST');
      }

      const pdfBlob = pdf.output('blob');
      setStaticSigUrl(null);
      setIsGenerating(false);
      onSignAndSubmit(pdfBlob);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setStaticSigUrl(null);
      setIsGenerating(false);
    }
  };

  return (
    <div className="doc-wrapper">
      <div className="doc-page" ref={documentRef}>
        {/* Document Header */}
        <div className="doc-header">
          <h1 className="doc-main-title">{t.docMainTitle}</h1>
          <h2 className="doc-thesis-title">{t.thesisTitle}</h2>
          <div className="doc-meta-row">
            <span>
              {t.docDate}: {currentDate}
            </span>
            <span>
              {t.docPassagesEvaluated}: {total}
            </span>
          </div>
        </div>

        <div className="doc-divider" />

        {/* Section I: Participant Info */}
        <section className="doc-section">
          <h3 className="doc-section-title">{t.docSection1}</h3>
          <div className="doc-info-grid">
            <div className="doc-info-item">
              <span className="doc-info-label">{t.docName}</span>
              <span className="doc-info-value">{participant.name}</span>
            </div>
            <div className="doc-info-item">
              <span className="doc-info-label">{t.docRole}</span>
              <span className="doc-info-value">{participant.role}</span>
            </div>
            <div className="doc-info-item">
              <span className="doc-info-label">{t.docAffiliation}</span>
              <span className="doc-info-value">{participant.affiliation}</span>
            </div>
            <div className="doc-info-item">
              <span className="doc-info-label">{t.docLitBg}</span>
              <span className="doc-info-value">{participant.hasLiteratureBackground}</span>
            </div>
          </div>
        </section>

        <div className="doc-divider" />

        {/* Section II: Summary Metrics & Overall UAT */}
        <section className="doc-section">
          <h3 className="doc-section-title">{t.docSection2}</h3>
          <div className="doc-metrics-table">
            <table>
              <thead>
                <tr>
                  <th>{t.docMetric}</th>
                  <th>{t.docValue}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>{t.docPassageMean}</strong>
                  </td>
                  <td>
                    <strong>{passageMean.toFixed(2)}</strong> / 5.00
                  </td>
                </tr>
                {criteriaAverages.map(({ label, avg }) => (
                  <tr key={label}>
                    <td>{label} (Avg)</td>
                    <td>{avg.toFixed(2)} / 5.00</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>{t.docUatMean}</strong>
                  </td>
                  <td>
                    <strong>{uatMean.toFixed(2)}</strong> / 5.00
                  </td>
                </tr>
                {uatRows.map(({ label, value }) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{value.toFixed(2)} / 5.00</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {uatRatings.qualitativeFeedback.trim() && (
            <div className="doc-qualitative-box">
              <strong>{t.docQualitativeTitle}:</strong>
              <p>{uatRatings.qualitativeFeedback.trim()}</p>
            </div>
          )}
        </section>

        <div className="doc-divider" />

        {/* Section III: Per-Passage Results */}
        <section className="doc-section">
          <h3 className="doc-section-title">{t.docSection3}</h3>
          <div className="doc-results-table">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t.docPassageId}</th>
                  <th>{t.docPeriod}</th>
                  <th>LA</th>
                  <th>CA</th>
                  <th>CO</th>
                  <th>CM</th>
                  <th>Avg</th>
                  <th>{t.docRating}</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map((ev, i) => {
                  const ratingLabel = getLikertLabel(Math.round(ev.averageScore), lang);
                  return (
                    <tr key={ev.item.id} className={ev.averageScore < 3 ? 'row-flagged' : ''}>
                      <td>{i + 1}</td>
                      <td>{ev.item.id}</td>
                      <td className="td-period">{getPeriodLabel(ev.item.period, lang)}</td>
                      <td>{ev.scores.linguisticAccuracy}</td>
                      <td>{ev.scores.culturalAuthenticity}</td>
                      <td>{ev.scores.comprehensibility}</td>
                      <td>{ev.scores.completeness}</td>
                      <td>
                        <strong>{ev.averageScore.toFixed(2)}</strong>
                      </td>
                      <td
                        className={`td-rating ${
                          ev.averageScore >= 4 ? 'good' : ev.averageScore >= 3 ? 'ok' : 'poor'
                        }`}
                      >
                        {ratingLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="doc-table-legend">
            <strong>{t.docLegendTitle}:</strong> LA = {t.criteriaLinguisticLabel}, CA ={' '}
            {t.criteriaCulturalLabel}, CO = {t.criteriaComprehensibilityLabel}, CM ={' '}
            {t.criteriaCompletenessLabel}
          </p>
        </section>

        {/* Section IV: Conditional Error Analysis */}
        {errorEvals.length > 0 && (
          <>
            <div className="doc-divider" />
            <section className="doc-section">
              <h3 className="doc-section-title">{t.docSection4Error}</h3>
              <p className="doc-text">
                {errorEvals.length} {t.ofLabel} {total} {t.docErrorSummary}
              </p>
              <div className="doc-error-table">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t.docPassageId}</th>
                      <th>{t.docColLinguistic}</th>
                      <th>{t.docColCultural}</th>
                      <th>{t.docColComprehensibility}</th>
                      <th>{t.docColTemporal}</th>
                      <th>{t.docColNotes}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errorEvals.map(({ ev, index }) => (
                      <tr key={ev.item.id}>
                        <td>{index}</td>
                        <td>{ev.item.id}</td>
                        <td>{ev.errorAnalysis?.linguisticError ? '✓' : '—'}</td>
                        <td>{ev.errorAnalysis?.culturalMisrepresentation ? '✓' : '—'}</td>
                        <td>{ev.errorAnalysis?.comprehensibilityIssue ? '✓' : '—'}</td>
                        <td>{ev.errorAnalysis?.temporalMisalignment ? '✓' : '—'}</td>
                        <td className="td-notes">{ev.errorAnalysis?.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <div className="doc-divider" />

        {/* Certification & Signature */}
        <section className="doc-section doc-signature-section">
          <h3 className="doc-section-title">
            {errorEvals.length > 0 ? t.docCertHeadingWithErrors : t.docCertHeadingNoErrors}
          </h3>
          <p className="doc-certification-text">
            {t.docCertBodyPrefix}
            <strong>{participant.name}</strong>
            {t.docCertBodyMiddle}
            {total}
            {t.docCertBodySuffix}
          </p>

          <div className="doc-signature-block">
            <div className="doc-signature-area">
              {staticSigUrl ? (
                <div className="doc-static-signature">
                  <img src={staticSigUrl} alt="Participant Signature" />
                </div>
              ) : (
                <SignaturePad ref={signatureRef} lang={lang} onChange={setHasSig} />
              )}
            </div>
            <div className="doc-signature-label">
              <div className="doc-sig-line" />
              <p className="doc-sig-name">{participant.name}</p>
              <p className="doc-sig-affiliation">
                {participant.role} • {participant.affiliation}
              </p>
              <p className="doc-sig-date">{currentDate}</p>
            </div>
          </div>

          {!staticSigUrl && (
            <div className="doc-actions-inner">
              <button
                className="btn-confirm-signature"
                onClick={handleConfirmAndSubmit}
                disabled={isGenerating || !hasSig}
              >
                {isGenerating ? t.btnGeneratingPdf : t.btnConfirmSubmit}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Actions outside printable document */}
      <div className="doc-actions no-print">
        <button className="btn-secondary" onClick={onBackToUat}>
          {t.btnBackToUat}
        </button>
        <button className="btn-restart" onClick={onRestart}>
          {t.btnStartNew}
        </button>
      </div>
    </div>
  );
}
