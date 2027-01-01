
import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { InventoryPage } from '../pageObjects/pages/InventoryPage';
import { CartPage } from '../pageObjects/pages/CartPage';
import { CheckoutPage } from '../pageObjects/pages/CheckoutPage';
import type { Customer } from '../pageObjects/pages/CheckoutPage';
import type { OrderItem } from '../../support/orderItems';

const inventoryPage = new InventoryPage();
const cartPage = new CartPage();
const checkoutPage = new CheckoutPage();

function checkoutWithCustomer(overrides: Partial<Customer> = {}): void {
  cartPage.startCheckout();

  cy.fixture<Customer>('customer').then((customer) => {
    checkoutPage.fillCustomer({ ...customer, ...overrides });
    checkoutPage.continue();
  });
}

Given('the user has added {string} to the cart', (productName: string) => {
  inventoryPage.addToCart(productName);
  inventoryPage.header.cartBadgeShouldShow(1);
});

When('the user opens the cart', () => {
  inventoryPage.header.openCart();
  cartPage.shouldBeOpen();
});

When('the user checks out with the default customer data', () => {
  checkoutWithCustomer();
});

When('the user starts checkout without a first name', () => {
  checkoutWithCustomer({ firstName: '' });
});

When('the user finishes the order', () => {
  checkoutPage.finish();
});

Then('the order confirmation should be displayed', () => {
  checkoutPage.confirmationShouldBeDisplayed();
});

Then('the checkout error message should contain {string}', (message: string) => {
  checkoutPage.errorMessage.shouldContain(message);
});

When('the user removes {string} from the cart', (productName: string) => {
  cartPage.removeItem(productName);
});

Then('the cart should be empty', () => {
  cartPage.shouldBeEmpty();
  cartPage.header.cartBadgeShouldNotExist();
});

When('the user starts checkout leaving {string} empty', (field: string) => {
  if (field !== 'firstName' && field !== 'lastName' && field !== 'postalCode') {
    throw new Error(`Unsupported customer field: ${field}`);
  }

  checkoutWithCustomer({ [field]: '' });
});

Then('the item total should equal the sum of the product prices', () => {
  checkoutPage.itemTotalShouldMatchProductPrices();
});

Then('the order total should equal the item total plus tax', () => {
  checkoutPage.totalShouldBeItemTotalPlusTax();
});

When('the user starts checkout', () => {
  cartPage.startCheckout();
  checkoutPage.shouldBeOpen();
});

When('the user cancels the checkout', () => {
  checkoutPage.cancel();
});

Then('the cart should contain {string}', (productName: string) => {
  cartPage.shouldBeOpen();
  cartPage.shouldContain(productName);
});

When('the user continues shopping', () => {
  cartPage.continueShopping();
});

When('the user goes back home', () => {
  checkoutPage.backHome();
});

When('the user notes the list price of {string}', (productName: string) => {
  inventoryPage.priceOf(productName).as('listPrice', { type: 'static' });
});

Then('the cart should show {string} once with the price from the list', (productName: string) => {
  cartPage.quantityOf(productName).should('have.text', '1');

  cy.get<string>('@listPrice').then((listPrice) => {
    cartPage.priceOf(productName).should('have.text', listPrice);
  });
});

Then('the overview should list {string}', (productName: string) => {
  checkoutPage.e.itemNames().should(($names) => {
    const names = Array.from($names, (el) => el.textContent?.trim());
    expect(names, 'overview product names').to.include(productName);
  });
});

Then('the payment information should be {string}', (text: string) => {
  checkoutPage.e.paymentInfo().should('have.text', text);
});

Then('the shipping information should be {string}', (text: string) => {
  checkoutPage.e.shippingInfo().should('have.text', text);
});

Then('the cart should contain exactly one product named {string}', (productName: string) => {
  cartPage.shouldBeOpen();

  cartPage.e.cartItems()
    .should('have.length', 1)
    .find('[data-test="inventory-item-name"]')
    .should('have.text', productName);

  cartPage.quantityOf(productName)
    .should('have.text', '1');
});

When('the user corrects the missing {word} and continues', (field: string) => {
  if (field !== 'firstName' && field !== 'lastName' && field !== 'postalCode') {
    throw new Error(`Unsupported customer field: ${field}`);
  }
  checkoutPage.shouldBeOpen();
  cy.fixture<Customer>('customer').then((customer) => {
    checkoutPage.customerShouldMatch({ ...customer, [field]: '' });
    checkoutPage.fillCustomer({ [field]: customer[field] });
    checkoutPage.customerShouldMatch(customer);
    checkoutPage.continue();
  });
});

When('the user remembers the {int} cart items', (count: number) => {
  cartPage.snapshotItems(count)
    .as('cartSnapshot', { type: 'static' });
});

Then('the order overview should match the remembered cart', () => {
  cy.get<OrderItem[]>('@cartSnapshot').then((items) => {
    checkoutPage.overviewShouldMatchCart(items);
  });
});

Then('the cart should contain only these catalog products: {string}', (names: string) => {
  const selected = names.split(';').map((name) => name.trim());
  expect(new Set(selected).size, 'unique requested names').to.equal(selected.length);
  cy.fixture<Array<{ name: string; price: string }>>('catalog').then((catalog) => {
    const expected = selected.map((name) => {
      const product = catalog.find((item) => item.name === name);
      if (!product) throw new Error(`Unknown catalog product: ${name}`);
      return { ...product, quantity: 1 };
    });
    cartPage.itemsShouldMatch(expected);
  });
});

When('the user dismisses the checkout error message', () => {
  checkoutPage.errorMessage.dismiss();
});

Then('the checkout error message should not be displayed', () => {
  checkoutPage.errorMessage.shouldNotExist();
});

When('the user submits an empty customer form', () => {
  checkoutPage.shouldBeOpen();
  checkoutPage.customerShouldMatch({ firstName: '', lastName: '', postalCode: '' });
  checkoutPage.continue();
});
