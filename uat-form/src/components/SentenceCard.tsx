import type { SurveyItem } from '../types/uat';
import { PERIOD_COLORS } from '../types/uat';
import { BookOpen, Sparkles, BookMarked } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { translations, getPeriodLabel, type Lang } from '../locales/translations';
import './SentenceCard.css';

interface SentenceCardProps {
  item: SurveyItem;
  lang: Lang;
}

export default function SentenceCard({ item, lang }: SentenceCardProps) {
  const periodColor = PERIOD_COLORS[item.period];
  const t = translations[lang];

  return (
    <div className="sentence-card">
      <div className="sentence-meta">
        <span
          className="period-badge"
          style={{
            background: `${periodColor}15`,
            color: periodColor,
            borderColor: `${periodColor}30`,
          }}
        >
          {getPeriodLabel(item.period, lang)}
        </span>
        <span className="passage-id">
          {t.passageBadge} {item.id}
        </span>
      </div>

      <div className="sentence-panels">
        <div className="panel panel-original">
          <div className="panel-header">
            <BookOpen size={18} />
            <span>{t.originalTextLabel}</span>
          </div>
          <div className="panel-body">
            <div className="panel-text">
              <ReactMarkdown>{item.original}</ReactMarkdown>
            </div>
          </div>
        </div>

        <div className="panel-divider">
          <div className="divider-line" />
          <div className="divider-icon">
            <span className="divider-arrow-desktop">→</span>
            <span className="divider-arrow-mobile">↓</span>
          </div>
          <div className="divider-line" />
        </div>

        <div className="panel panel-modern">
          <div className="panel-header">
            <Sparkles size={18} />
            <span>{t.modernTranslationLabel}</span>
          </div>
          <div className="panel-body">
            <div className="panel-text">
              <ReactMarkdown>{item.modern}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      {item.glossary && (
        <div className="glossary-box">
          <div className="glossary-header">
            <BookMarked size={16} />
            <span>{t.glossaryLabel}</span>
          </div>
          <div className="glossary-body">
            <ReactMarkdown>{item.glossary}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
