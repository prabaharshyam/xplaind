"use client";

import { Icon } from "@/components/art/icons";
import { toast } from "@/components/toast";
import { secondaryButtonSm } from "@/components/ui";

/** AQ-8: the toast as it looks, and a button that shows the real one at the top of the screen. */
export function ToastDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:bg-white dark:text-zinc-900">
        <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white">
          <Icon name="tick" size={12} />
        </span>
        Saved
      </p>
      <button type="button" onClick={() => toast("Saved")} className={secondaryButtonSm}>
        Show the toast
      </button>
    </div>
  );
}
