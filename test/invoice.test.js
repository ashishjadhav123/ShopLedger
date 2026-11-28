'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// Fixtures use the saved order-line fields consumed by the invoice and pricing
// modules. gstRate is expressed as a percentage, as invoice.js expects.
function line(name, price, qty, hsn, gstRate) {
  return { name, sku: name.toUpperCase(), price, qty, hsn, gstRate };
}

function compareFigures(order, expectedInvoice, expectedPricing) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const pricingFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
    },
    expectedInvoice
  );
  assert.deepEqual(
    {
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      tax: pricingFigures.tax,
      cgst: pricingFigures.cgst,
      sgst: pricingFigures.sgst,
      total: pricingFigures.total
    },
    expectedPricing
  );
}

test('invoice matches checkout for #1001 mixed 5% and 12% lines without a coupon', () => {
  compareFigures({
    id: 1001,
    coupon: '',
    items: [line('Rice', 100, 2, '1006', 5), line('Ghee', 250, 2, '0405', 12)]
  }, {
    subtotal: 700,
    discount: 0,
    tax: 70,
    cgst: 35,
    sgst: 35,
    total: 770,
    rows: [{ gstPercent: 5, line: 200, lineTax: 10 }, { gstPercent: 12, line: 500, lineTax: 60 }]
  }, {
    subtotal: 700,
    discount: 0,
    tax: 70,
    cgst: 35,
    sgst: 35,
    total: 770
  });
});

test('invoice matches checkout for #1002 with SAVE10', () => {
  compareFigures({
    id: 1002,
    coupon: 'SAVE10',
    items: [line('Rice', 200, 2, '1006', 5), line('Ghee', 100, 2, '0405', 12)]
  }, {
    subtotal: 600,
    discount: 60,
    tax: 39.6,
    cgst: 19.8,
    sgst: 19.8,
    total: 579.6,
    rows: [{ gstPercent: 5, line: 400, lineTax: 18 }, { gstPercent: 12, line: 200, lineTax: 21.6 }]
  }, {
    subtotal: 600,
    discount: 60,
    tax: 39.6,
    cgst: 19.8,
    sgst: 19.8,
    total: 579.6
  });
});

test('invoice matches checkout for #1004 SAVE10 on ₹2,240 at the ₹150 cap', () => {
  compareFigures({
    id: 1004,
    coupon: 'SAVE10',
    items: [line('Rice', 500, 4, '1006', 5), line('Ghee', 240, 1, '0405', 12)]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 120.17,
    cgst: 60.09,
    sgst: 60.08,
    total: 2210.17,
    rows: [{ gstPercent: 5, line: 2000, lineTax: 93.3 }, { gstPercent: 12, line: 240, lineTax: 26.87 }]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 120.17,
    cgst: 60.09,
    sgst: 60.08,
    total: 2210.17
  });
});

test('invoice matches checkout for #1008 all 18% lines without a coupon', () => {
  compareFigures({
    id: 1008,
    coupon: '',
    items: [line('Tea', 250, 2, '0902', 18), line('Coffee', 500, 1, '0901', 18)]
  }, {
    subtotal: 1000,
    discount: 0,
    tax: 180,
    cgst: 90,
    sgst: 90,
    total: 1180,
    rows: [{ gstPercent: 18, line: 500, lineTax: 90 }, { gstPercent: 18, line: 500, lineTax: 90 }]
  }, {
    subtotal: 1000,
    discount: 0,
    tax: 180,
    cgst: 90,
    sgst: 90,
    total: 1180
  });
});
