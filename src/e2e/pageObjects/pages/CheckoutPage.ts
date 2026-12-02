import { BasePage } from '../BasePage';
import { ErrorMessageComponent } from '../components/ErrorMessageComponent';
import { byTest } from '../../../support/selectors';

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

  /** Overview page: item total must equal the sum of product prices. */
  itemTotalShouldMatchProductPrices(): void {
    this.e.itemPrices().then(($prices) => {
      const prices = Array.from($prices)
        .map((element) => toCents(element.innerText));
      const expected = prices.reduce((sum, price) => sum + price, 0);

      this.e.subtotal().should(($subtotal) => {
        const actual = toCents($subtotal.text());
        expect(actual, 'item total in cents').to.equal(expected);
      });
    });
  }

  /** Overview page: total must equal item total plus tax. */
  totalShouldBeItemTotalPlusTax(): void {
    this.e.subtotal().invoke('text').then((subtotalText) => {
      const subtotal = toCents(subtotalText);

      return this.e.tax().invoke('text').then((taxText) => {
        return subtotal + toCents(taxText);
      });
    }).then((expected) => {
      this.e.total().should(($total) => {
        const actual = toCents($total.text());
        expect(actual, 'order total in cents').to.equal(expected);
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
}

/** "Item total: $39.98" -> 3998 cents. */
function toCents(text: string): number {
  const match = text.trim().match(/^(?:(?:Item total|Tax|Total):\s*)?\$(\d+)\.(\d{2})$/);

  if (!match) {
    throw new Error(`Invalid price format: ${text}`);
  }

  const cents = Number(match[1]) * 100 + Number(match[2]);

  if (!Number.isSafeInteger(cents)) {
    throw new Error(`Price exceeds safe integer range: ${text}`);
  }

  return cents;
}
