var test = require('node:test');
var assert = require('node:assert').strict;
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

// Leave gstRate unset on HSN-based items so the lookup is exercised.
function item(name, price, qty, hsn, gstRate) {
  return { name, price, qty, hsn, gstRate };
}

var cases = [
  {
    id: 1001, label: 'mixed HSN slabs', coupon: '',
    items: [item('Rice', 640, 1, '1006'), item('Butter', 260, 1, '0405')],
    amounts: { subtotal: 900, discount: 0, tax: 63.20, cgst: 31.60, sgst: 31.60, total: 963.20 },
    lines: [[5, 32], [12, 31.20]]
  },
  {
    id: 1002, label: 'SAVE10 before GST', coupon: 'SAVE10',
    items: [item('Rice', 640, 1, '1006'), item('Sunflower oil', 190, 2, '1512')],
    amounts: { subtotal: 1020, discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90 },
    lines: [[5, 28.80], [5, 17.10]]
  },
  {
    id: 1004, label: 'SAVE10 cap', coupon: 'SAVE10',
    items: [item('Groundnut oil', 1120, 2, '1508')],
    amounts: { subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50 },
    lines: [[5, 104.50]]
  },
  {
    id: 1008, label: '18% without coupon', coupon: '',
    items: [item('Tea', 140, 1, '0902', 18), item('Syrup', 180, 2, '2106')],
    amounts: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 },
    lines: [[18, 25.20], [18, 64.80]]
  }
];

cases.forEach(function (order) {
  test('CURRENT BEHAVIOUR: #' + order.id + ' ' + order.label, function () {
    var billed = pricing.computeTotals(order.items, order.coupon);
    var printed = invoice.computeInvoiceFigures(order);
    for (var key of Object.keys(order.amounts)) {
      assert.equal(printed[key], order.amounts[key], 'invoice ' + key);
      assert.equal(billed[key], order.amounts[key], 'checkout ' + key);
    }
    assert.deepEqual(printed.rows.map(row => [row.gstPercent, row.lineTax]), order.lines);
    assert.deepEqual(billed.lines.map(line => [line.gstPercent, line.tax]), order.lines);
  });
});


test('Capped SAVE10 matches checkout across GST slabs', function () {
  var order = {
    coupon: 'SAVE10',
    items: [item('Rice', 500, 2, '1006'), item('Ghee', 1000, 1, '0405')]
  };
  var billed = pricing.computeTotals(order.items, order.coupon);
  var printed = invoice.computeInvoiceFigures(order);

  // Each line gets half the capped discount, leaving 925 taxable per line.
  assert.deepEqual(billed.lines.map(line => line.taxable), [925, 925]);
  assert.deepEqual(printed.rows.map(row => [row.hsn, row.gstPercent, row.lineTax]), [
    ['1006', 5, 46.25],
    ['0405', 12, 111]
  ]);
  var expected = { subtotal: 2000, discount: 150, tax: 157.25, cgst: 78.63, sgst: 78.62, total: 2007.25 };
  for (var key of Object.keys(expected)) {
    assert.equal(printed[key], expected[key], key);
    assert.equal(printed[key], billed[key], key);
  }
});

