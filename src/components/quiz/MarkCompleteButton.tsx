import { getStatus, markCompleted, progressStore } from '../../lib/progress';
import { useProgress } from '../../lib/use-progress';
import { useMounted } from '../progress/useMounted';
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';

/** For lessons without a quiz: lets the student mark the lesson as completed. */
export default function MarkCompleteButton({ lessonId, lang }: { lessonId: string; lang: Lang }) {
  const text = t(lang).lesson;
  const progress = useProgress();
  const mounted = useMounted();
  const completed = getStatus(progress, lessonId) === 'completed';

  if (mounted && completed) {
    return (
      <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
        {text.markedComplete}
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={() => progressStore.update((d) => markCompleted(d, lessonId, new Date()))}
      className={`inline-flex items-center rounded-lg bg-brand-600 px-4 py-2.5 font-medium text-white hover:bg-brand-700 dark:bg-brand-500 dark:text-slate-950 dark:hover:bg-brand-400 ${mounted ? '' : 'invisible'}`}
    >
      {text.markComplete}
    </button>
  );
}
