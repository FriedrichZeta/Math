import { countCompleted } from '../../lib/progress';
import { useProgress } from '../../lib/use-progress';
import { useMounted } from './useMounted';

interface Props {
  lessonIds: string[];
}

/** "x of n lessons completed" (singular for one lesson) with a progress bar. */
export default function SubjectProgress({ lessonIds }: Props) {
  const progress = useProgress();
  const mounted = useMounted();
  const total = lessonIds.length;
  const done = countCompleted(progress, lessonIds);
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className={mounted ? '' : 'invisible'}>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {done} of {total} {total === 1 ? 'lesson' : 'lessons'} completed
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
