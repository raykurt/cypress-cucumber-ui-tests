/** Footer shown on every page after login: social media links. */
export class FooterComponent {
  e = {
    socialLinks: () => cy.get<HTMLAnchorElement>('.footer a'),
  };

  /** Validate the exact social accounts without leaving the app. */
  socialLinksShouldPointToSauceLabs(): void {
    const expectedAccounts = [
      { name: 'Twitter/X', urls: ['https://twitter.com/saucelabs', 'https://x.com/saucelabs'] },
      { name: 'Facebook', urls: ['https://www.facebook.com/saucelabs'] },
      { name: 'LinkedIn', urls: ['https://www.linkedin.com/company/sauce-labs'] },
    ];

    this.e.socialLinks().should(($links) => {
      const actualUrls = Array.from($links)
        .map(link => link.href.replace(/\/$/, ''));

      expect(actualUrls, 'social link count').to.have.length(expectedAccounts.length);

      const missingAccounts = expectedAccounts
        .filter(account => !actualUrls.some(url => account.urls.includes(url)))
        .map(account => account.name);

      expect(missingAccounts, 'missing or incorrect social accounts').to.be.empty;
    });
  }
}
