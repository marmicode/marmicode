import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MarkdownToken, MarkdownTokens } from '@marmicode/block/core';
import { injectMarkdownTokensComponent } from './markdown-tokens-loader';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-markdown-emphasis',
  template: `<em>
    <ng-container
      *ngComponentOutlet="
        MarkdownTokensComponent() ?? null;
        inputs: { tokens: token.tokens }
      "
    />
  </em>`,
  imports: [NgComponentOutlet],
})
export class MarkdownEmphasisComponent {
  @Input() token!: MarkdownTokens.Em & { tokens?: MarkdownToken[] };

  MarkdownTokensComponent = injectMarkdownTokensComponent();
}
