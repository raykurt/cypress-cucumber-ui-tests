import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { InventoryPage } from '../pageObjects/pages/InventoryPage';
import { ProductDetailsPage } from '../pageObjects/pages/ProductDetailsPage';

const inventoryPage = new InventoryPage();
const detailsPage = new ProductDetailsPage();

Given('the user is logged in as {string}', (user: 'standard' | 'locked') => {
  cy.login(user);
  inventoryPage.open();
});

Then('the products page should be displayed', () => {
  inventoryPage.shouldBeDisplayed();
});

Then('the product list should contain {int} products', (count: number) => {
  inventoryPage.e.items().should('have.length', count);
});

When('the user sorts products by {string}', (option: string) => {
  inventoryPage.sortBy(option);
});

Then('the products should be sorted by {word} in {word} order', (field: string, direction: string) => {
  inventoryPage.shouldBeSortedBy(field, direction);
});

When('the user adds {string} to the cart', (productName: string) => {
  inventoryPage.addToCart(productName);
});

Then('the cart badge should show {int}', (count: number) => {
  inventoryPage.header.cartBadgeShouldShow(count);
});

When('the user removes {string} on the products page', (productName: string) => {
  inventoryPage.removeFromList(productName);
});

Then('the cart badge should not be shown', () => {
  inventoryPage.header.cartBadgeShouldNotExist();
});

When('the user reloads the page', () => {
  cy.reload();
});

When('the user opens the details of {string}', (productName: string) => {
  // Remember the list price, so the details page can be compared with it
  inventoryPage.priceOf(productName).as('listPrice', { type: 'static' });
  inventoryPage.openDetails(productName);
});

Then('the details page should show {string} with the price from the list', (productName: string) => {
  detailsPage.shouldBeOpen();
  detailsPage.e.name().should('have.text', productName);

  cy.get<string>('@listPrice').then((listPrice) => {
    detailsPage.e.price().should('have.text', listPrice);
  });
});

When('the user goes back to the products', () => {
  detailsPage.backToProducts();
});

Then('the add to cart button for {string} should be available', (productName: string) => {
  inventoryPage.e.addToCartButton(productName)
    .should('be.visible')
    .and('be.enabled');

  inventoryPage.e.removeButton(productName)
    .should('not.exist');
});

Then('the remove button for {string} should be available', (productName: string) => {
  inventoryPage.e.removeButton(productName)
    .should('be.visible')
    .and('be.enabled');

  inventoryPage.e.addToCartButton(productName)
    .should('not.exist');
});

Then('the inventory should match the catalog fixture', () => {
  cy.fixture<Array<{ name: string; price: string }>>('catalog').then((items) => {
    inventoryPage.catalogShouldMatch(items);
  });
});

Then('the selected sort value should be {string}', (value: string) => {
  inventoryPage.e.sortSelect().should('have.value', value);
});

When('the user remembers the description of {string}', (name: string) => {
  inventoryPage.descriptionOf(name).as('listDescription', { type: 'static' });
});

Then('the details description should match the list', () => {
  cy.get<string>('@listDescription').then((text) => detailsPage.descriptionShouldBe(text));
});

When('the user adds the current detail product to the cart', () => {
  detailsPage.addToCart();
});

When('the user removes the current detail product from the cart', () => {
  detailsPage.removeFromCart();
});
