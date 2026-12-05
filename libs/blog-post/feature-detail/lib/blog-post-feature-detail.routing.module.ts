import { CommonModule } from '@angular/common';
import { inject, NgModule } from '@angular/core';
import { ResolveFn, RouterModule, Routes } from '@angular/router';
import { BlogPost } from '@marmicode/blog-post/ui';
import { ContentRepository } from '@marmicode/content/infra';
import { blogPostDetailRouterHelper } from '@marmicode/shared/router-helpers';
import { map } from 'rxjs/operators';
import { articleToBlogPost } from './article-to-blog-post';
import { BlogPostDetailPageComponent } from './blog-post-detail-page.component';

/**
 * Loaded before the page is activated, so the cover is there on the page's first render
 * and the library thumbnail can morph into it.
 * Resolves to `undefined` when no article has this slug.
 */
const resolveBlogPost: ResolveFn<BlogPost | undefined> = (route) =>
  inject(ContentRepository)
    .getArticle(
      route.paramMap.get(blogPostDetailRouterHelper.BLOG_POST_SLUG_PARAM) ?? '',
    )
    .pipe(map((article) => article && articleToBlogPost(article)));

export const routes: Routes = [
  /* /blog/:blogPostSlug */
  {
    path: `:${blogPostDetailRouterHelper.BLOG_POST_SLUG_PARAM}`,
    component: BlogPostDetailPageComponent,
    resolve: { blogPost: resolveBlogPost },
  },
];

@NgModule({
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class BlogPostFeatureDetailRoutingModule {}
