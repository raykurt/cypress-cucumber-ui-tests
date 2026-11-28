import { When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { HeaderComponent } from '../pageObjects/components/HeaderComponent';
import { FooterComponent } from '../pageObjects/components/FooterComponent';

const header = new HeaderComponent();
const footer = new FooterComponent();

When('the user resets the app state from the side menu', () => {
  header.resetAppState();
});

When('the user opens the side menu', () => {
  header.openMenu();
});

Then('the About link should point to the Sauce Labs website', () => {
  // External site: check the link target instead of leaving the app under test
  header.e.aboutLink().should('be.visible').and('have.attr', 'href').and('include', 'saucelabs.com');
});

Then('the footer should link to the Sauce Labs social media accounts', () => {
  footer.socialLinksShouldPointToSauceLabs();
});
