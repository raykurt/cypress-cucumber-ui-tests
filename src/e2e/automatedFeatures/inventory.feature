
@run @inventory
Feature: Product list
  Logged-in users see the products, sort them and add them to the cart.

  Background:
    Given the user is logged in as "standard"

  @smoke @regression @TC-3101
  Scenario: Products are listed after login
    Then the products page should be displayed
    And the product list should contain 6 products

  @regression @TC-3102
  Scenario Outline: Sort the product list
    When the user sorts products by "<option>"
    Then the products should be sorted by <field> in <direction> order

    Examples:
      | option              | field | direction  |
      | Name (A to Z)       | name  | ascending  |
      | Name (Z to A)       | name  | descending |
      | Price (low to high) | price | ascending  |
      | Price (high to low) | price | descending |

  @regression @TC-3103
  Scenario: Adding a product updates the cart badge
    When the user adds "Sauce Labs Backpack" to the cart
    Then the cart badge should show 1

  @regression @TC-3104
  Scenario: Adding several products counts all of them
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user adds "Sauce Labs Bolt T-Shirt" to the cart
    Then the cart badge should show 3

  @regression @TC-3105
  Scenario: Removing a product on the list clears the cart badge
    When the user adds "Sauce Labs Backpack" to the cart
    And the user removes "Sauce Labs Backpack" on the products page
    Then the cart badge should not be shown

  @regression @TC-3106
  Scenario: The cart is kept after a page reload
    When the user adds "Sauce Labs Backpack" to the cart
    And the user reloads the page
    Then the cart badge should show 1

  @regression @TC-3107
  Scenario Outline: Product details show the same name and price as the list
    When the user opens the details of "<product>"
    Then the details page should show "<product>" with the price from the list
    When the user goes back to the products
    Then the products page should be displayed

    Examples:
      | product                       |
      | Sauce Labs Backpack |
      | Sauce Labs Bike Light |
      | Sauce Labs Bolt T-Shirt |
      | Sauce Labs Fleece Jacket |
      | Sauce Labs Onesie |
      | Test.allTheThings() T-Shirt (Red) |

  @regression @TC-3108
  Scenario: Product buttons reflect the cart state after a page reload
    Then the add to cart button for "Sauce Labs Backpack" should be available
    When the user adds "Sauce Labs Backpack" to the cart
    Then the remove button for "Sauce Labs Backpack" should be available
    And the cart badge should show 1
    When the user reloads the page
    Then the remove button for "Sauce Labs Backpack" should be available
    And the cart badge should show 1
    When the user removes "Sauce Labs Backpack" on the products page
    Then the add to cart button for "Sauce Labs Backpack" should be available
    And the cart badge should not be shown

  @regression @TC-3109
  Scenario: Sorting products preserves the cart state
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    Then the cart badge should show 2
    When the user sorts products by "Price (low to high)"
    Then the products should be sorted by price in ascending order
    And the product list should contain 6 products
    And the cart badge should show 2
    And the remove button for "Sauce Labs Backpack" should be available
    And the remove button for "Sauce Labs Bike Light" should be available
    And the add to cart button for "Sauce Labs Bolt T-Shirt" should be available

  @regression @TC-4504
  Scenario: Inventory matches the expected product catalog
    Then the product list should contain 6 products
    And the inventory should match the catalog fixture

  @regression @TC-4505
  Scenario Outline: Sort control reflects the selected option
    When the user sorts products by "<option>"
    Then the selected sort value should be "<value>"

    Examples:
      | option              | value |
      | Name (A to Z)       | az    |
      | Name (Z to A)       | za    |
      | Price (low to high) | lohi  |
      | Price (high to low) | hilo  |

  @regression @TC-4506
  Scenario: Sorting preserves the complete catalog
    When the user sorts products by "Price (high to low)"
    Then the products should be sorted by price in descending order
    And the inventory should match the catalog fixture
    When the user sorts products by "Name (Z to A)"
    Then the products should be sorted by name in descending order
    And the inventory should match the catalog fixture

  @regression @TC-4508
  Scenario: Product description and cart state stay consistent across pages
    When the user remembers the description of "Sauce Labs Backpack"
    And the user opens the details of "Sauce Labs Backpack"
    Then the details page should show "Sauce Labs Backpack" with the price from the list
    And the details description should match the list
    When the user adds the current detail product to the cart
    Then the cart badge should show 1
    When the user goes back to the products
    Then the remove button for "Sauce Labs Backpack" should be available

  @regression @TC-4510
  Scenario: Removing from details updates the inventory button
    When the user adds "Sauce Labs Bike Light" to the cart
    And the user opens the details of "Sauce Labs Bike Light"
    And the user removes the current detail product from the cart
    Then the cart badge should not be shown
    When the user goes back to the products
    Then the add to cart button for "Sauce Labs Bike Light" should be available

  @regression @TC-4511
  Scenario: A product added on details appears in the cart
    When the user opens the details of "Sauce Labs Fleece Jacket"
    And the user adds the current detail product to the cart
    And the user opens the cart
    Then the cart should contain exactly one product named "Sauce Labs Fleece Jacket"
