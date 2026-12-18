import { BasePage } from '../BasePage';
import { HeaderComponent } from '../components/HeaderComponent';
import { byTest, toSlug } from '../../../support/selectors';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  header = new HeaderComponent();

  e = {
    ...this.header.e,
    title: () => byTest('title'),
    items: () => byTest('inventory-item'),
    itemNames: () => byTest('inventory-item-name'),
    itemPrices: () => byTest('inventory-item-price'),
    sortSelect: () => byTest('product-sort-container'),
    addToCartButton: (productName: string) => byTest(`add-to-cart-${toSlug(productName)}`),
    removeButton: (productName: string) => byTest(`remove-${toSlug(productName)}`),
    item: (productName: string) => {
      const escaped = productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return cy.contains('[data-test="inventory-item-name"]', new RegExp(`^${escaped}$`))
        .closest('[data-test="inventory-item"]');
    },
  };

  shouldBeDisplayed(): void {
    this.shouldBeOpen();
    this.e.title().should('have.text', 'Products');
  }

  addToCart(productName: string): void {
    this.e.addToCartButton(productName).click();
  }

  removeFromList(productName: string): void {
    this.e.removeButton(productName).click();
  }

  /** Price shown on the list for one product, e.g. "$29.99" */
  priceOf(productName: string): Cypress.Chainable<string> {
    return this.e.item(productName)
      .find('[data-test="inventory-item-price"]')
      .invoke('text');
  }

  openDetails(productName: string): void {
    this.e.item(productName)
      .find('[data-test="inventory-item-name"]')
      .click();
  }

  sortBy(visibleOption: string): void {
    this.e.sortSelect().select(visibleOption);
  }

  shouldBeSortedBy(field: string, direction: string): void {
    if (field !== 'name' && field !== 'price') {
      throw new Error(`Unsupported sort field: ${field}`);
    }

    if (direction !== 'ascending' && direction !== 'descending') {
      throw new Error(`Unsupported sort direction: ${direction}`);
    }

    if (field === 'price') {
      this.e.itemPrices().should(($els) => {
        const actual = Array.from(
          $els,
          (el) => Number(el.innerText.replace('$', ''))
        );

        expect(
          actual.every(Number.isFinite),
          'valid product prices'
        ).to.equal(true);

        this.assertSorted(actual, (a, b) => a - b, direction);
      });
    } else {
      this.e.itemNames().should(($els) => {
        const actual = Array.from(
          $els,
          (el) => el.innerText.trim()
        );

        this.assertSorted(
          actual,
          (a, b) => a.localeCompare(b),
          direction
        );
      });
    }
  }

  private assertSorted<T>(
    actual: T[],
    compare: (a: T, b: T) => number,
    direction: 'ascending' | 'descending',
  ): void {
    expect(
      actual.length,
      'products to compare'
    ).to.be.greaterThan(1);

    const expected = [...actual].sort((a, b) =>
      direction === 'ascending'
        ? compare(a, b)
        : compare(b, a),
    );

    expect(
      actual,
      `products sorted in ${direction} order`
    ).to.deep.equal(expected);
  }

  catalogShouldMatch(expected: Array<{ name: string; price: string }>): void {
    this.shouldBeDisplayed();
    this.e.items().should(($rows) => {
      const actual = Array.from($rows, (row) => ({
        name: row.querySelector('[data-test="inventory-item-name"]')?.textContent?.trim(),
        price: row.querySelector('[data-test="inventory-item-price"]')?.textContent?.trim(),
      }));
      expect(actual, 'catalog size').to.have.length(expected.length);
      expect(actual, 'catalog contents').to.have.deep.members(expected);
    });
  }

  descriptionOf(productName: string): Cypress.Chainable<string> {
    return this.e.item(productName).find('[data-test="inventory-item-desc"]')
      .invoke('text').should('not.be.empty');
  }
}
