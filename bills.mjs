/* ========================================================================
   bills.mjs
   Author: William Brian Richmond
   Project: BitLedger Personal Code Sample
   Description: Bill validation, weekly selection, and draft comparison.
============================================================================ */

/* ========================================================================
   1) Bill validation
============================================================================ */
/**
 * Validate a bill draft and normalize it for the weekly list.
 * Amounts are integer cents. Null represents an unknown amount.
 */
export function validateBill(draft) {
    const errors = {};
    const payee = draft.payee.trim();
    const dueDate = parseDate(draft.dueDate);
    const amount = draft.amount.trim();
    let amountCents = null;

    if (!payee) errors.payee = 'Enter a payee.';
    if (!dueDate) errors.dueDate = 'Enter a valid due date.';

    if (amount) {
        const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(amount);
        if (match) {
            amountCents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
        } else {
            errors.amount = 'Enter a nonnegative amount up to 9,999,999.99, without commas.';
        }
    }

    return Object.keys(errors).length
        ? { errors }
        : { bill: { payee, dueDate: draft.dueDate, amountCents } };
}

/* ========================================================================
   2) Calendar dates and weekly selection
============================================================================ */
function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return null;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function weekRange(selectedDate) {
    const start = parseDate(selectedDate);
    if (!start) return null;
    start.setUTCDate(start.getUTCDate() - start.getUTCDay());
    const end = new Date(start);
    end.setUTCDate(start.getUTCDate() + 6);
    return {
        start: start,
        end: end,
    };
}

export function billsForWeek(bills, selectedDate) {
    const week = weekRange(selectedDate);
    if (!week) return [];
    return bills.filter(({ dueDate }) => {
        const date = parseDate(dueDate);
        return date && date >= week.start && date <= week.end;
    })
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.payee.localeCompare(b.payee));
}

/* ========================================================================
   3) Draft comparison
============================================================================ */
export function hasChanges(original, draft) {
    return original.payee !== draft.payee || original.dueDate !== draft.dueDate ||
        original.amount !== draft.amount;
}
