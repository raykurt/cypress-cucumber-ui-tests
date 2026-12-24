import { BasePage } from '../BasePage';
import { HeaderComponent } from '../components/HeaderComponent';
import { byTest, toSlug } from '../../../support/selectors';
import { readOrderItems } from '../../../support/orderItems';
import type { OrderItem } from '../../../support/orderItems';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  header = new HeaderComponent();

  e = {
    ...this.header.e,
    cartItems: () => byTest('inventory-item'),
    checkoutButton: () => byTest('checkout'),
    continueShoppingButton: () => byTest('continue-shopping'),
    removeButton: (productName: string) => byTest(`remove-${toSlug(productName)}`),
    item: (productName: string) => {
      const escapedName = productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const exactName = new RegExp(`^${escapedName}$`);

      return cy.contains('[data-test="inventory-item-name"]', exactName)
        .closest('[data-test="inventory-item"]');
    },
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
    this.e.item(productName).should('be.visible');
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

  snapshotItems(expectedCount: number): Cypress.Chainable<OrderItem[]> {
  this.shouldBeOpen();

  return this.e.cartItems()
    .should(($rows) => {
      expect($rows.length, 'cart item count')
        .to.equal(expectedCount);

      readOrderItems($rows);
    })
    .then(($rows) => readOrderItems($rows));
}

  itemsShouldMatch(expected: OrderItem[]): void {
    this.shouldBeOpen();
    this.e.cartItems().should(($rows) => {
      const actual = readOrderItems($rows);
      expect(actual, 'cart item count').to.have.length(expected.length);
      expect(actual, 'cart contents').to.have.deep.members(expected);
    });
  }
}
