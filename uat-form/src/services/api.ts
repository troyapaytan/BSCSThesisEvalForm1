import surveyItemsRaw from '../data/surveyItems.json';
import type {
  LinguisticPeriod,
  SurveyItem,
  UatSubmissionPayload,
} from '../types/uat';

const UAT_WEBHOOK_URL =
  import.meta.env.VITE_UAT_WEBHOOK_URL ||
  'https://aisla.taptan.space/webhook/thesisuat';

const ALL_SURVEY_ITEMS: SurveyItem[] = surveyItemsRaw as SurveyItem[];

/**
 * Randomly samples 1 passage from each linguistic period (tagalog, pilipino, filipino)
 * so every UAT participant evaluates 3 passages covering all three eras.
 */
export function sampleUatPassages(): SurveyItem[] {
  const periods: LinguisticPeriod[] = ['tagalog', 'pilipino', 'filipino'];
  return periods.flatMap((period) => {
    const pool = ALL_SURVEY_ITEMS.filter((item) => item.period === period);
    if (pool.length === 0) return [];
    const idx = Math.floor(Math.random() * pool.length);
    return [pool[idx]];
  });
}

export async function submitUatResults(payload: UatSubmissionPayload): Promise<void> {
  const response = await fetch(UAT_WEBHOOK_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Failed to submit UAT results: ${response.status} ${response.statusText}`);
  }

  let data: { response?: string; status?: string } | undefined;
  try {
    data = await response.json();
  } catch {
    // Allow empty 200 OK responses if n8n webhook responds without JSON body
    return;
  }

  if (data && data.response && data.response !== 'SUCCESS') {
    throw new Error('Server did not confirm submission. Please try again.');
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJson(data: unknown, filename: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  downloadBlob(blob, filename);
}
