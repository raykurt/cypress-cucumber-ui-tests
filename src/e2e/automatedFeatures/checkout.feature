
@run @checkout
Feature: Cart and checkout
  Users review the cart and complete an order.

  Background:
    Given the user is logged in as "standard"

  @smoke @regression @TC-3201
  Scenario: Complete an order
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user checks out with the default customer data
    And the user finishes the order
    Then the order confirmation should be displayed

  @negative @regression @TC-3202
  Scenario: Checkout requires a first name
    Given the user has added "Sauce Labs Bike Light" to the cart
    When the user opens the cart
    And the user starts checkout without a first name
    Then the checkout error message should contain "First Name is required"

  @regression @TC-3203
  Scenario: Remove a product from the cart
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user removes "Sauce Labs Backpack" from the cart
    Then the cart should be empty

  @negative @regression @TC-3204
  Scenario Outline: Checkout requires every customer field
    Given the user has added "Sauce Labs Bike Light" to the cart
    When the user opens the cart
    And the user starts checkout leaving "<field>" empty
    Then the checkout error message should contain "<message>"

    Examples:
      | field      | message                 |
      | lastName   | Last Name is required   |
      | postalCode | Postal Code is required |

  @regression @TC-3205
  Scenario: Order total is the item total plus tax
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user opens the cart
    And the user checks out with the default customer data
    Then the item total should equal the sum of the product prices
    And the order total should equal the item total plus tax

  @regression @TC-3206
  Scenario: Cancelling checkout returns to the cart with the items kept
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user starts checkout
    And the user cancels the checkout
    Then the cart should contain "Sauce Labs Backpack"

  @regression @TC-3207
  Scenario: Continue shopping from the cart
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user continues shopping
    Then the products page should be displayed
    And the cart badge should show 1

  @regression @TC-3208
  Scenario: After the order the cart is empty and the user can go back home
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user checks out with the default customer data
    And the user finishes the order
    Then the order confirmation should be displayed
    And the cart badge should not be shown
    When the user goes back home
    Then the products page should be displayed

  @regression @TC-3209
  Scenario: The cart shows the quantity and the same price as the product list
    When the user notes the list price of "Sauce Labs Onesie"
    And the user adds "Sauce Labs Onesie" to the cart
    And the user opens the cart
    Then the cart should show "Sauce Labs Onesie" once with the price from the list

  @regression @TC-3210
  Scenario: The order overview shows the products, payment and shipping information
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user checks out with the default customer data
    Then the overview should list "Sauce Labs Backpack"
    And the payment information should be "SauceCard #31337"
    And the shipping information should be "Free Pony Express Delivery!"

  @regression @TC-3211
  Scenario: Removing one product preserves the other product in the cart
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    Then the cart badge should show 2
    When the user opens the cart
    And the user removes "Sauce Labs Backpack" from the cart
    Then the cart badge should show 1
    And the cart should contain exactly one product named "Sauce Labs Bike Light"
    When the user removes "Sauce Labs Bike Light" from the cart
    Then the cart should be empty

  @negative @regression @TC-3212
  Scenario: User can correct missing customer data and complete the order
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user starts checkout without a first name
    Then the checkout error message should contain "First Name is required"
    When the user corrects the missing firstName and continues
    Then the overview should list "Sauce Labs Backpack"
    When the user finishes the order
    Then the order confirmation should be displayed
    And the cart badge should not be shown

  @regression @TC-3213
  Scenario: Cancelling the order overview preserves cart items
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    Then the cart badge should show 2
    When the user opens the cart
    And the user checks out with the default customer data
    Then the overview should list "Sauce Labs Backpack"
    And the overview should list "Sauce Labs Bike Light"
    When the user cancels the checkout
    Then the products page should be displayed
    And the cart badge should show 2
    When the user opens the cart
    Then the cart should contain "Sauce Labs Backpack"
    And the cart should contain "Sauce Labs Bike Light"
    When the user checks out with the default customer data
    And the user finishes the order
    Then the order confirmation should be displayed
    And the cart badge should not be shown

  @regression @TC-3214
  Scenario: Order overview preserves all cart item details
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user adds "Sauce Labs Bolt T-Shirt" to the cart
    Then the cart badge should show 3
    When the user opens the cart
    Then the cart should contain "Sauce Labs Backpack"
    And the cart should contain "Sauce Labs Bike Light"
    And the cart should contain "Sauce Labs Bolt T-Shirt"
    When the user remembers the 3 cart items
    And the user checks out with the default customer data
    Then the order overview should match the remembered cart
    And the order total should equal the item total plus tax

  @regression @TC-3215
  Scenario: Removing a cart item updates the order overview and subtotal
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user adds "Sauce Labs Onesie" to the cart
    And the user opens the cart
    And the user removes "Sauce Labs Bike Light" from the cart
    Then the cart badge should show 2
    And the cart should contain "Sauce Labs Backpack"
    And the cart should contain "Sauce Labs Onesie"
    When the user remembers the 2 cart items
    And the user checks out with the default customer data
    Then the order overview should match the remembered cart
    And the order total should equal the item total plus tax
    When the user finishes the order
    Then the order confirmation should be displayed
    And the cart badge should not be shown

  @regression @TC-4512
  Scenario: Cart contains exactly the selected catalog products
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Onesie" to the cart
    And the user opens the cart
    Then the cart should contain only these catalog products: "Sauce Labs Backpack; Sauce Labs Onesie"
    And the cart badge should show 2

  @regression @TC-4513
  Scenario: Cart reload preserves exact item data
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Fleece Jacket" to the cart
    And the user opens the cart
    Then the cart should contain only these catalog products: "Sauce Labs Backpack; Sauce Labs Fleece Jacket"
    When the user reloads the page
    Then the cart should contain only these catalog products: "Sauce Labs Backpack; Sauce Labs Fleece Jacket"
    And the cart badge should show 2

  @regression @TC-4514
  Scenario: A removed cart product can be added again
    When the user adds "Sauce Labs Backpack" to the cart
    And the user opens the cart
    And the user removes "Sauce Labs Backpack" from the cart
    Then the cart should be empty
    When the user continues shopping
    Then the add to cart button for "Sauce Labs Backpack" should be available
    When the user adds "Sauce Labs Backpack" to the cart
    And the user opens the cart
    Then the cart should contain only these catalog products: "Sauce Labs Backpack"

  @regression @TC-4515
  Scenario: All catalog products are preserved in checkout
    When the user adds "Sauce Labs Backpack" to the cart
    When the user adds "Sauce Labs Bike Light" to the cart
    When the user adds "Sauce Labs Bolt T-Shirt" to the cart
    When the user adds "Sauce Labs Fleece Jacket" to the cart
    When the user adds "Sauce Labs Onesie" to the cart
    And the user opens the details of "Test.allTheThings() T-Shirt (Red)"
    And the user adds the current detail product to the cart
    And the user opens the cart
    Then the cart badge should show 6
    And the cart should contain only these catalog products: "Sauce Labs Backpack; Sauce Labs Bike Light; Sauce Labs Bolt T-Shirt; Sauce Labs Fleece Jacket; Sauce Labs Onesie; Test.allTheThings() T-Shirt (Red)"
    When the user remembers the 6 cart items
    And the user checks out with the default customer data
    Then the order overview should match the remembered cart
    And the order total should equal the item total plus tax

  @regression @negative @TC-4516
  Scenario Outline: User corrects either remaining missing customer field
    Given the user has added "Sauce Labs Bike Light" to the cart
    When the user opens the cart
    And the user starts checkout leaving "<field>" empty
    Then the checkout error message should contain "<message>"
    When the user corrects the missing <field> and continues
    Then the overview should list "Sauce Labs Bike Light"
    When the user finishes the order
    Then the order confirmation should be displayed

    Examples:
      | field      | message                 |
      | lastName   | Last Name is required   |
      | postalCode | Postal Code is required |

  @regression @negative @TC-4517
  Scenario: Checkout validation error can be dismissed and corrected
    Given the user has added "Sauce Labs Backpack" to the cart
    When the user opens the cart
    And the user starts checkout without a first name
    Then the checkout error message should contain "First Name is required"
    When the user dismisses the checkout error message
    Then the checkout error message should not be displayed
    When the user corrects the missing firstName and continues
    Then the overview should list "Sauce Labs Backpack"

  @regression @negative @TC-4518
  Scenario: Submitting a completely empty form shows the first required field error
    Given the user has added "Sauce Labs Onesie" to the cart
    When the user opens the cart
    And the user starts checkout
    And the user submits an empty customer form
    Then the checkout error message should contain "First Name is required"
