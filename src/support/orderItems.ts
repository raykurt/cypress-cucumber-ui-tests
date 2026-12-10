
export interface OrderItem {
  name: string;
  quantity: number;
  price: string;
}

function readText(row: HTMLElement, id: string): string {
  const elements = row.querySelectorAll(`[data-test="${id}"]`);

  expect(elements.length, `${id} element count`).to.equal(1);

  const text = elements[0].textContent?.trim() ?? '';

  expect(text, id).not.to.equal('');

  return text;
}

export function readOrderItems(
  $rows: JQuery<HTMLElement>
): OrderItem[] {
  return Array.from($rows, (row) => {
    const name = readText(row, 'inventory-item-name');
    const quantity = readText(row, 'item-quantity');
    const price = readText(row, 'inventory-item-price');

    expect(quantity, `${name} quantity`)
      .to.match(/^[1-9]\d*$/);

    expect(price, `${name} price`)
      .to.match(/^\$\d+\.\d{2}$/);

    return {
      name,
      quantity: Number(quantity),
      price
    };
  });
}
