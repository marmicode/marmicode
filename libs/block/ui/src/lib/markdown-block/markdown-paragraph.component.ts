import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MarkdownToken, MarkdownTokens } from '@marmicode/block/core';
import { injectMarkdownTokensComponent } from './markdown-tokens-loader';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-markdown-paragraph',
  template: ` <p>
    <ng-container
      *ngComponentOutlet="
        MarkdownTokensComponent() ?? null;
        inputs: { tokens: token.tokens }
      "
    ></ng-container>
  </p>`,
  imports: [NgComponentOutlet],
})
export class MarkdownParagraphComponent {
  @Input() token!: MarkdownTokens.Paragraph & { tokens?: MarkdownToken[] };

  MarkdownTokensComponent = injectMarkdownTokensComponent();
}
