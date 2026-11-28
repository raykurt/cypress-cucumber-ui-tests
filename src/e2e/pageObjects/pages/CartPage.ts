import { BasePage } from '../BasePage';
import { HeaderComponent } from '../components/HeaderComponent';
import { byTest, toSlug } from '../../../support/selectors';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  header = new HeaderComponent();

  e = {
    ...this.header.e,
    cartItems: () => byTest('inventory-item'),
    checkoutButton: () => byTest('checkout'),
    continueShoppingButton: () => byTest('continue-shopping'),
    removeButton: (productName: string) => byTest(`remove-${toSlug(productName)}`),
    item: (productName: string) => byTest('inventory-item').filter(`:contains("${productName}")`),
  };

  removeItem(productName: string): void {
    this.e.removeButton(productName).click();
  }

  startCheckout(): void {
    this.e.checkoutButton().click();
  }

  continueShopping(): void {
    this.e.continueShoppingButton().click();
  }

  shouldContain(productName: string): void {
    this.e.cartItems().should('contain.text', productName);
  }

  quantityOf(productName: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.e.item(productName).find('[data-test="item-quantity"]');
  }

  priceOf(productName: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.e.item(productName).find('[data-test="inventory-item-price"]');
  }

  shouldBeEmpty(): void {
    this.e.cartItems().should('not.exist');
  }
}
