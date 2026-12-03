import { inject, PendingTasks } from '@angular/core';
import { rxComputed } from '@jscutlery/rx-computed';
import { defer, from } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

/**
 * Lazily loads `MarkdownTokensComponent`, as it imports the components that use it.
 *
 * The pending task makes server rendering wait for it:
 * otherwise, prerendering could serialize a page before the nested tokens render.
 */
export function injectMarkdownTokensComponent() {
  const pendingTasks = inject(PendingTasks);
  return rxComputed(() =>
    defer(() => {
      const removeTask = pendingTasks.add();
      return from(import('./markdown-tokens.component')).pipe(
        map(({ MarkdownTokensComponent }) => MarkdownTokensComponent),
        /* After the component is set, so change detection is already scheduled. */
        finalize(removeTask),
      );
    }),
  );
}
