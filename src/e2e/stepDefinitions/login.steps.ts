import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { LoginPage } from '../pageObjects/pages/LoginPage';
import { HeaderComponent } from '../pageObjects/components/HeaderComponent';

const loginPage = new LoginPage();
const header = new HeaderComponent();

Given('the user is on the login page', () => {
  loginPage.open();
});

When('the user logs in as {string}', (user: string) => {
  cy.fixture('users').then((users) => {
    loginPage.login(users[user].username, users[user].password);
  });
});

When('the user logs in with username {string} and password {string}', (username: string, password: string) => {
  loginPage.login(username, password);
});

Then('the login error message should contain {string}', (message: string) => {
  loginPage.errorMessage.shouldContain(message);
});

When('the user logs out', () => {
  header.logout();
});

Then('the login page should be displayed', () => {
  cy.location('pathname').should('eq', '/');
  loginPage.e.loginButton().should('be.visible');
});

When('the user opens {string} without logging in', (path: string) => {
  // The app answers inner pages with 404 but still renders them, like BasePage.open()
  cy.visit(path, { failOnStatusCode: false });
});

Then('the products page should be displayed within {int} seconds', (seconds: number) => {
  // performance_glitch_user logs in slowly on purpose; allow a longer, explicit wait for this check only
  cy.url({ timeout: seconds * 1000 }).should('include', '/inventory.html');
  cy.get('[data-test="title"]').should('have.text', 'Products');
});

When('the user dismisses the login error message', () => {
  loginPage.errorMessage.dismiss();
});

Then('the login error message should not be displayed', () => {
  loginPage.errorMessage.shouldNotExist();
});
