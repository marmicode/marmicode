import cookAvatarUri from './cook-avatar.webp';
import cookPictureSmallUri from './cook-small.webp';
import cookPictureUri from './cook.webp';

/**
 * Younes's portrait, shared by the cook card, the cook portrait (home and coaching heroes) and his blog posts.
 * `uri` is 1280px wide (also used as og:image), `srcset` adds a 640px version for small renders.
 * `avatarUri` is a small square crop of the same photo, centered on his head, for round avatars.
 */
export const cookPicture = {
  uri: cookPictureUri,
  srcset: `${cookPictureSmallUri} 640w, ${cookPictureUri} 1280w`,
  width: 1280,
  height: 1010,
  avatarUri: cookAvatarUri,
  alt: 'Younes Jaaidi wearing a red apron and holding wooden cooking spoons, standing in a kitchen-themed setup with jars of fairy lights and programming stickers (JavaScript, TypeScript, Angular, Nx, RxJS) on a shelf behind him.',
};
