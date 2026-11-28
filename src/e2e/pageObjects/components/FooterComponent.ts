/** Footer shown on every page after login: social media links. */
export class FooterComponent {
  e = {
    // The social links have no data-test attributes, so they are found inside the footer
    socialLinks: () => cy.get('.footer a'),
  };

  /** Links open other websites, so only their targets are checked (no clicking out of the app). */
  socialLinksShouldPointToSauceLabs(): void {
    this.e.socialLinks()
      .should('have.length.at.least', 3)
      .each(($link) => {
        expect($link.attr('href'), 'social link').to.match(/sauce-?labs/i);
      });
  }
}
