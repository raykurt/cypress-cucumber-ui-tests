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
  header.aboutLinkShouldPointToSauceLabs();
});

Then('the footer should link to the Sauce Labs social media accounts', () => {
  footer.socialLinksShouldPointToSauceLabs();
});
