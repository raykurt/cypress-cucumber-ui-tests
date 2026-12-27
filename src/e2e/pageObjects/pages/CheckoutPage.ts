
import { BasePage } from '../BasePage';
import { ErrorMessageComponent } from '../components/ErrorMessageComponent';
import { byTest } from '../../../support/selectors';
import { readOrderItems } from '../../../support/orderItems';
import type { OrderItem } from '../../../support/orderItems';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Covers the three checkout steps: customer info, overview, confirmation. */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';

  errorMessage = new ErrorMessageComponent();

  e = {
    ...this.errorMessage.e,
    firstName: () => byTest('firstName'),
    lastName: () => byTest('lastName'),
    postalCode: () => byTest('postalCode'),
    continueButton: () => byTest('continue'),
    cancelButton: () => byTest('cancel'),
    itemPrices: () => byTest('inventory-item-price'),
    subtotal: () => byTest('subtotal-label'),
    tax: () => byTest('tax-label'),
    total: () => byTest('total-label'),
    backHomeButton: () => byTest('back-to-products'),
    itemNames: () => byTest('inventory-item-name'),
    paymentInfo: () => byTest('payment-info-value'),
    shippingInfo: () => byTest('shipping-info-value'),
    finishButton: () => byTest('finish'),
    completeHeader: () => byTest('complete-header'),
    items: () => byTest('inventory-item'),
  };

  fillCustomer(customer: Partial<Customer>): void {
    if (customer.firstName) this.e.firstName().type(customer.firstName);
    if (customer.lastName) this.e.lastName().type(customer.lastName);
    if (customer.postalCode) this.e.postalCode().type(customer.postalCode);
  }

  continue(): void {
    this.e.continueButton().click();
  }

  cancel(): void {
    this.e.cancelButton().click();
  }

  backHome(): void {
    this.e.backHomeButton().click();
  }

  /** Overview page: "Item total" must be the sum of the product prices listed above it. */
  itemTotalShouldMatchProductPrices(): void {
    this.e.itemPrices().then(($prices) => {
      const expectedCents = Array.from($prices)
        .map(price => toCents(price.innerText))
        .reduce((sum, cents) => sum + cents, 0);

      this.e.subtotal().invoke('text').should((text) => {
        expect(toCents(text), 'item total in cents').to.equal(expectedCents);
      });
    });
  }

  /** Overview page: compare total with subtotal + tax using integer cents. */
  totalShouldBeItemTotalPlusTax(): void {
    this.e.subtotal().invoke('text').then((subtotalText) => {
      this.e.tax().invoke('text').then((taxText) => {
        const expectedCents = toCents(subtotalText) + toCents(taxText);

        this.e.total().invoke('text').should((totalText) => {
          expect(toCents(totalText), 'order total in cents').to.equal(expectedCents);
        });
      });
    });
  }

  finish(): void {
    this.e.finishButton().click();
  }

  confirmationShouldBeDisplayed(): void {
    this.isCurrentUrlIncludes('/checkout-complete.html');
    this.e.completeHeader().should('have.text', 'Thank you for your order!');
  }

  /** Verify that checkout overview preserves the original cart data. */
  overviewShouldMatchCart(expected: OrderItem[]): void {
    this.isCurrentUrlIncludes('/checkout-step-two.html');

    this.e.items().should(($rows) => {
      const actual = readOrderItems($rows);

      expect(actual, 'overview item count')
        .to.have.length(expected.length);

      expect(actual, 'overview products')
        .to.have.deep.members(expected);
    });

    const expectedCents = expected.reduce(
      (sum, item) => sum + toCents(item.price) * item.quantity,
      0
    );

    this.e.subtotal().invoke('text').should((text) => {
      expect(toCents(text), 'subtotal from original cart')
        .to.equal(expectedCents);
    });
  }

  customerShouldMatch(expected: Partial<Customer>): void {
    this.shouldBeOpen();
    const fields = ['firstName', 'lastName', 'postalCode'] as const;
    fields.forEach((field) => {
      const value = expected[field];
      if (value !== undefined) this.e[field]().should('have.value', value);
    });
  }
}

/** "Item total: $39.98" -> 3998 cents. */
function toCents(text: string): number {
  const match = text.trim().match(/^(?:(?:Item total|Tax|Total):\s*)?\$(\d+)\.(\d{2})$/);

  if (!match) {
    throw new Error(`Invalid price format: "${text}"`);
  }

  return Number(match[1]) * 100 + Number(match[2]);
}
