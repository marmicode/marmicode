import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MarkdownToken, MarkdownTokens } from '@marmicode/block/core';
import { injectMarkdownTokensComponent } from './markdown-tokens-loader';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-markdown-text',
  template: `@if (token.tokens) {
  <ng-container
        *ngComponentOutlet="
          MarkdownTokensComponent() ?? null;
          inputs: { tokens: token.tokens }
        "
  ></ng-container>
}
@if (!token.tokens) {
  <span>{{ token.raw! }}</span>
}`,
  imports: [NgComponentOutlet],
})
export class MarkdownTextComponent {
  @Input() token!: MarkdownTokens.Text & { tokens?: MarkdownToken[] };

  MarkdownTokensComponent = injectMarkdownTokensComponent();
}
