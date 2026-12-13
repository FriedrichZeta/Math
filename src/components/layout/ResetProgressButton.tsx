import { progressStore } from '../../lib/progress';

/** Erases all saved progress after the student confirms. */
export default function ResetProgressButton() {
  return (
    <button
      type="button"
      onClick={() => {
        const confirmed = window.confirm(
          'Reset progress for every lesson? Your completed lessons and quiz scores saved in this browser will be erased.',
        );
        if (confirmed) progressStore.reset();
      }}
      className="-ml-2 self-start rounded-md px-2 py-1 text-sm text-slate-500 sm:ml-0 sm:self-auto underline-offset-4 hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-100"
    >
      Reset progress
    </button>
  );
}
