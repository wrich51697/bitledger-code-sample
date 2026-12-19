import { test } from 'node:test';
import assert from 'node:assert/strict';
import { billsForWeek, hasChanges, validateBill, weekRange } from '../bills.mjs';

const draft = { payee: '  Oak Grove Internet  ', dueDate: '2026-12-17', amount: '' };

test('omitted amounts stay unknown and explicit zero stays zero', () => {
    assert.deepEqual(validateBill(draft).bill, {
        payee: 'Oak Grove Internet', dueDate: '2026-12-17', amountCents: null,
    });
    assert.equal(validateBill({ ...draft, amount: '0.00' }).bill.amountCents, 0);
    assert.equal(validateBill({ ...draft, amount: '90.15' }).bill.amountCents, 9015);
});

test('invalid input is reported by field without mutating the draft', () => {
    const input = { payee: ' ', dueDate: '2026-02-30', amount: '1.001' };
    assert.deepEqual(Object.keys(validateBill(input).errors), ['payee', 'dueDate', 'amount']);
    assert.equal(input.amount, '1.001');
    assert.ok(validateBill({ ...draft, amount: '-1' }).errors.amount);
    assert.ok(validateBill({ ...draft, amount: '10000000' }).errors.amount);
});

test('a Sunday–Saturday week can cross a month and year boundary', () => {
    const { start, end } = weekRange('2027-01-01');
    assert.equal(start.toISOString(), '2026-12-27T00:00:00.000Z');
    assert.equal(end.toISOString(), '2027-01-02T00:00:00.000Z');
    assert.equal(weekRange('2027-13-01'), null);
});

test('the weekly list includes both boundaries and sorts a new array', () => {
    const bills = [
        { payee: 'Last', dueDate: '2027-01-02' },
        { payee: 'Outside', dueDate: '2027-01-03' },
        { payee: 'First', dueDate: '2026-12-27' },
    ];
    assert.deepEqual(billsForWeek(bills, '2027-01-01').map(bill => bill.payee), ['First', 'Last']);
    assert.equal(bills[0].payee, 'Last');
});

test('restoring the original draft clears the unsaved-change condition', () => {
    const edited = { ...draft, amount: '0.00' };
    assert.equal(hasChanges(draft, edited), true);
    edited.amount = draft.amount;
    assert.equal(hasChanges(draft, edited), false);
});
