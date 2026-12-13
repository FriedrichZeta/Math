import { getStatus, type LessonStatus } from '../../lib/progress';
import { useProgress } from '../../lib/use-progress';
import { useMounted } from './useMounted';

const STYLES: Record<LessonStatus, { label: string; className: string }> = {
  'not-started': {
    label: 'Not started',
    className: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  },
  'in-progress': {
    label: 'In progress',
    className: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300',
  },
  completed: {
    label: 'Completed',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  },
};

/** Small pill showing whether a lesson is not started, in progress or completed. */
export default function LessonStatusBadge({ lessonId }: { lessonId: string }) {
  const progress = useProgress();
  const mounted = useMounted();
  const { label, className } = STYLES[getStatus(progress, lessonId)];
  return (
    <span
      className={`inline-flex self-start min-w-[6.5rem] justify-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${className} ${mounted ? '' : 'invisible'}`}
    >
      {completedIcon(label)}
      {label}
    </span>
  );
}

function completedIcon(label: string) {
  if (label !== 'Completed') return null;
  return (
    <svg className="mr-1 size-3.5 self-center" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}
