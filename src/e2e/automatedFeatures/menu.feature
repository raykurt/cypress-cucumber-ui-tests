@run @menu
Feature: Side menu and footer
  The side menu and the footer are available on every page after login.

  Background:
    Given the user is logged in as "standard"

  @regression @TC-3401
  Scenario: Reset App State empties the cart
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user resets the app state from the side menu
    Then the cart badge should not be shown

  @regression @TC-3402
  Scenario: The About link points to the Sauce Labs website
    When the user opens the side menu
    Then the About link should point to the Sauce Labs website

  @regression @TC-3403
  Scenario: The footer links to the Sauce Labs social media accounts
    Then the footer should link to the Sauce Labs social media accounts

  @regression @TC-3404
  Scenario: User can add products again after resetting the app state
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    Then the cart badge should show 2
    When the user resets the app state from the side menu
    Then the cart badge should not be shown
    When the user opens the cart
    Then the cart should be empty
    When the user continues shopping
    And the user reloads the page
    Then the add to cart button for "Sauce Labs Backpack" should be available
    When the user adds "Sauce Labs Backpack" to the cart
    Then the cart badge should show 1
    When the user opens the cart
    Then the cart should contain exactly one product named "Sauce Labs Backpack"
