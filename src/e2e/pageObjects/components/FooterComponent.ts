import { byTest } from '../../../support/selectors';

/** Footer shown on every page after login: social media links. */
export class FooterComponent {
  e = {
    twitter: () => byTest('social-twitter'),
    facebook: () => byTest('social-facebook'),
    linkedin: () => byTest('social-linkedin'),
  };

  /** Links open other websites, so only their targets are checked (no clicking out of the app). */
  socialLinksShouldPointToSauceLabs(): void {
    for (const link of [this.e.twitter, this.e.facebook, this.e.linkedin]) {
      link().should('have.attr', 'href').and('match', /sauce-?labs/i);
    }
  }
}
