@run @login
Feature: Login
  Users log in with their credentials; invalid attempts show a clear error.

  Background:
    Given the user is on the login page

  @smoke @regression @TC-3001
  Scenario: Standard user logs in successfully
    When the user logs in as "standard"
    Then the products page should be displayed

  @negative @regression @TC-3002
  Scenario Outline: Login fails with invalid data
    When the user logs in with username "<username>" and password "<password>"
    Then the login error message should contain "<message>"

    Examples:
      | username        | password       | message                              |
      | locked_out_user | secret_sauce   | Sorry, this user has been locked out |
      | standard_user   | wrong_password | Username and password do not match   |
      |                 | secret_sauce   | Username is required                 |
      | standard_user   |                | Password is required                 |

  @regression @TC-3003
  Scenario: User logs out from the side menu
    When the user logs in as "standard"
    And the user logs out
    Then the login page should be displayed

  @negative @regression @TC-3004
  Scenario: Products page cannot be opened without logging in
    When the user opens "/inventory.html" without logging in
    Then the login error message should contain "You can only access '/inventory.html' when you are logged in"

  @regression @TC-3005
  Scenario: A slow user can still log in
    When the user logs in as "performance"
    Then the products page should be displayed within 15 seconds

  @regression @TC-3006
  Scenario: User can dismiss a login error and retry successfully
    When the user logs in with username "standard_user" and password "wrong_password"
    Then the login error message should contain "Username and password do not match"
    When the user dismisses the login error message
    Then the login error message should not be displayed
    And the login page should be displayed
    When the user logs in as "standard"
    Then the products page should be displayed

  @negative @regression @TC-3007
  Scenario Outline: Unauthenticated users cannot access protected pages
    When the user opens "<path>" without logging in
    Then the login error message should contain "You can only access '<path>' when you are logged in"
    And the login page should be displayed

    Examples:
      | path                    |
      | /cart.html              |
      | /checkout-step-one.html |
      | /checkout-step-two.html |

  @negative @regression @TC-3008
  Scenario Outline: Protected pages cannot be accessed after logout
    When the user logs in as "standard"
    Then the products page should be displayed
    When the user logs out
    Then the login page should be displayed
    When the user opens "<path>" without logging in
    Then the login error message should contain "You can only access '<path>' when you are logged in"
    And the login page should be displayed
    When the user logs in as "standard"
    Then the products page should be displayed

    Examples:
      | path                    |
      | /inventory.html         |
      | /cart.html              |
      | /checkout-step-one.html |
      | /checkout-step-two.html |
