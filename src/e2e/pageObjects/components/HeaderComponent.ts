import { byTest } from '../../../support/selectors';

/** Header shown on every page after login: cart link, cart badge, side menu. */
export class HeaderComponent {
  e = {
    cartLink: () => byTest('shopping-cart-link'),
    cartBadge: () => byTest('shopping-cart-badge'),
    menuButton: () => cy.get('#react-burger-menu-btn'),
    logoutLink: () => byTest('logout-sidebar-link'),
    resetLink: () => byTest('reset-sidebar-link'),
    aboutLink: () => byTest('about-sidebar-link'),
    closeMenuButton: () => cy.get('#react-burger-cross-btn'),
  };

  openCart(): void {
    this.e.cartLink().click();
  }

  cartBadgeShouldShow(count: number): void {
    this.e.cartBadge().should('have.text', String(count));
  }

  cartBadgeShouldNotExist(): void {
    this.e.cartBadge().should('not.exist');
  }

  openMenu(): void {
    this.e.menuButton().click();
  }

  resetAppState(): void {
    this.openMenu();
    this.e.resetLink().click();
    this.e.closeMenuButton().click();
  }

  aboutLinkShouldPointToSauceLabs(): void {
    this.e.aboutLink().should(($link) => {
      expect($link, 'About link').to.have.length(1);
      expect($link, 'About link').to.be.visible;

      const href = $link.attr('href');
      if (!href) {
        throw new Error('About link has no href');
      }

      const { protocol, hostname } = new URL(href);
      expect(protocol, 'About link protocol').to.equal('https:');
      expect(['saucelabs.com', 'www.saucelabs.com'], 'About link hostname')
        .to.include(hostname);
    });
  }

  logout(): void {
    this.openMenu();
    this.e.logoutLink().click();
  }
}
