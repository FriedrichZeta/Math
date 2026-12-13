import { countCompleted } from '../../lib/progress';
import { useProgress } from '../../lib/use-progress';
import { useMounted } from './useMounted';
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';

interface Props {
  lessonIds: string[];
  lang: Lang;
}

/** "x of n lessons completed" (singular for one lesson) with a progress bar. */
export default function SubjectProgress({ lessonIds, lang }: Props) {
  const progress = useProgress();
  const mounted = useMounted();
  const total = lessonIds.length;
  const done = countCompleted(progress, lessonIds);
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className={mounted ? '' : 'invisible'}>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {t(lang).progress.completedCount(done, total)}
      </p>
      <div
        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-label="Lessons completed"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div className="h-full rounded-full bg-brand-600 dark:bg-brand-400" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
