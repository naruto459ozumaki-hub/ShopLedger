'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function compare(order, expected) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      total: invoiceFigures.total,
      lineGstPercents: invoiceFigures.rows.map((row) => row.gstPercent),
      lineTaxes: invoiceFigures.rows.map((row) => row.lineTax)
    },
    expected
  );

  return checkoutFigures;
}

test('FIXED BEHAVIOUR: order #1001 invoice applies its HSN GST slabs', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', price: 165, qty: 1, hsn: '0713', gstRate: null },
      { name: 'A2 Gir Cow Ghee 500ml', sku: 'DRY-001', price: 450, qty: 1, hsn: '0405', gstRate: null }
    ]
  };

  const checkoutFigures = compare(order, {
    subtotal: 615,
    discount: 0,
    tax: 62.25,
    total: 677.25,
    lineGstPercents: [5, 12],
    lineTaxes: [8.25, 54]
  });
  assert.deepEqual({ tax: checkoutFigures.tax, total: checkoutFigures.total }, { tax: 62.25, total: 677.25 });
});

test('FIXED BEHAVIOUR: order #1002 invoice applies SAVE10 before HSN GST', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006', gstRate: null },
      { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', price: 190, qty: 2, hsn: '1512', gstRate: null }
    ]
  };

  const checkoutFigures = compare(order, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    total: 963.9,
    lineGstPercents: [5, 5],
    lineTaxes: [28.8, 17.1]
  });
  assert.deepEqual({ discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total }, {
    discount: 102, tax: 45.9, total: 963.9
  });
});

test('FIXED BEHAVIOUR: order #1004 invoice applies the SAVE10 cap before HSN GST', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508', gstRate: null }
    ]
  };

  const checkoutFigures = compare(order, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    total: 2194.5,
    lineGstPercents: [5],
    lineTaxes: [104.5]
  });
  assert.deepEqual({ discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total }, {
    discount: 150, tax: 104.5, total: 2194.5
  });
});

test('FIXED BEHAVIOUR: order #1008 all-18% items without a coupon match checkout totals', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', price: 140, qty: 1, hsn: '0902', gstRate: null },
      { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', price: 180, qty: 2, hsn: '2106', gstRate: null }
    ]
  };

  const checkoutFigures = compare(order, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    total: 590,
    lineGstPercents: [18, 18],
    lineTaxes: [25.2, 64.8]
  });
  assert.deepEqual({ subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total }, {
    subtotal: 500, discount: 0, tax: 90, total: 590
  });
});

test('invoice figures match checkout HSN GST and capped coupon totals', () => {
  const orders = [
    {
      id: 1001,
      coupon: '',
      items: [
        { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', price: 165, qty: 1, hsn: '0713', gstRate: null },
        { name: 'A2 Gir Cow Ghee 500ml', sku: 'DRY-001', price: 450, qty: 1, hsn: '0405', gstRate: null }
      ]
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006', gstRate: null },
        { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', price: 190, qty: 2, hsn: '1512', gstRate: null }
      ]
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508', gstRate: null }
      ]
    },
    {
      id: 1008,
      coupon: '',
      items: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', price: 140, qty: 1, hsn: '0902', gstRate: null },
        { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', price: 180, qty: 2, hsn: '2106', gstRate: null }
      ]
    }
  ];

  for (const order of orders) {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        total: invoiceFigures.total,
        lines: invoiceFigures.rows.map((row) => ({ gstPercent: row.gstPercent, tax: row.lineTax }))
      },
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        total: checkoutFigures.total,
        lines: checkoutFigures.lines.map((line) => ({ gstPercent: line.gstPercent, tax: line.tax }))
      },
      `invoice mismatch for order #${order.id}`
    );
  }
});



