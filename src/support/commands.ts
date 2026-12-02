import { LoginPage } from '../e2e/pageObjects/pages/LoginPage';

type UserKey = 'standard' | 'locked';
type UserCredentials = { username: string; password: string };
type UsersFixture = Partial<Record<UserKey, UserCredentials>>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /**
       * Logs in once per user and caches the session (cookies + storage),
       * so later scenarios skip the login form.
       */
      login(user: UserKey): Chainable<void>;
    }
  }
}

Cypress.Commands.add('login', (user: UserKey) => {
  cy.fixture<UsersFixture>('users').then((users) => {
    const credentials = users[user];

    if (!credentials) {
      throw new Error(`Unknown user key in users fixture: ${user}`);
    }

    const { username, password } = credentials;

    cy.session(
      ['login', user],
      () => {
        const loginPage = new LoginPage();
        loginPage.open();
        loginPage.login(username, password);
        cy.location('pathname').should('eq', '/inventory.html');
      },
      {
        validate() {
          cy.getCookie('session-username')
            .should('have.property', 'value', username);
        },
      },
    );
  });
});

export {};
