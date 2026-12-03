import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MarkdownToken, MarkdownTokens } from '@marmicode/block/core';
import { injectMarkdownTokensComponent } from './markdown-tokens-loader';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-markdown-strong',
  template: `<strong>
    <ng-container
      *ngComponentOutlet="
        MarkdownTokensComponent() ?? null;
        inputs: { tokens: token.tokens }
      "
    ></ng-container>
  </strong>`,
  styles: `
    strong {
      color: var(--mc-dark-text);
      font-weight: 600;
    }
  `,
  imports: [NgComponentOutlet],
})
export class MarkdownStrongComponent {
  @Input() token!: MarkdownTokens.Strong & { tokens?: MarkdownToken[] };

  MarkdownTokensComponent = injectMarkdownTokensComponent();
}
