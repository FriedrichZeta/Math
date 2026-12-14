import { progressStore } from '../../lib/progress';
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';

/** Erases all saved progress after the student confirms. */
export default function ResetProgressButton({ lang }: { lang: Lang }) {
  const text = t(lang).footer;
  return (
    <button
      type="button"
      onClick={() => {
        const confirmed = window.confirm(text.resetConfirm);
        if (confirmed) progressStore.reset();
      }}
      className="-ml-2 self-start rounded-md px-2 py-1 text-sm text-slate-500 sm:ml-0 sm:self-auto underline-offset-4 hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-100"
    >
      {text.reset}
    </button>
  );
}
