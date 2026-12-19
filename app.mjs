/* ========================================================================
   app.mjs
   Author: William Brian Richmond
   Project: BitLedger Personal Code Sample
   Description: Weekly Dashboard rendering and bill form interactions.
============================================================================ */

import { billsForWeek, hasChanges, validateBill, weekRange } from './bills.mjs';

/* ========================================================================
   1) DOM references and sample data
============================================================================ */
const byId = id => document.getElementById(id);
const form = byId('bill-form');
const editor = byId('editor');
const confirmation = byId('discard-dialog');
const dateFilter = byId('week');
const list = byId('bills');
const status = byId('status');
const inputs = ['payee', 'dueDate', 'amount'];
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const calendarDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

const bills = [
    { id: 1, payee: 'Maple Street Electric', dueDate: '2026-12-14', amountCents: null },
    { id: 2, payee: 'Oak Grove Internet', dueDate: '2026-12-17', amountCents: 9000 },
];
let nextId = 3;
let editingId;
let original;
let opener;

/* ========================================================================
   2) Weekly Dashboard
============================================================================ */
function render() {
    const week = weekRange(dateFilter.value);
    byId('range').textContent = week
        ? calendarDate.format(week.start) + ' to ' + calendarDate.format(week.end)
        : 'Choose a valid date to view a week.';
    const visible = billsForWeek(bills, dateFilter.value);
    byId('empty').hidden = !week || visible.length > 0;
    list.replaceChildren(...visible.map(bill => {
        const row = document.createElement('li');
        const description = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = bill.payee;
        const details = document.createElement('span');
        const amount = bill.amountCents === null ? 'Amount unknown' : currency.format(bill.amountCents / 100);
        details.textContent = calendarDate.format(new Date(bill.dueDate + 'T00:00:00Z')) + ' · ' + amount;
        description.append(name, details);

        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Edit';
        button.setAttribute('aria-label', 'Edit ' + bill.payee);
        button.dataset.billId = bill.id;
        button.onclick = () => openEditor(button, bill);
        row.append(description, button);
        return row;
    }));
}

/* ========================================================================
   3) Bill editor and draft state
============================================================================ */
function readDraft() {
    return Object.fromEntries(inputs.map(id => [id, byId(id).value]));
}

function showErrors(errors = {}) {
    for (const id of inputs) {
        byId(id + '-error').textContent = errors[id] ?? '';
        if (errors[id]) byId(id).setAttribute('aria-invalid', 'true');
        else byId(id).removeAttribute('aria-invalid');
    }
    const first = inputs.find(id => errors[id]);
    if (first) byId(first).focus();
}

function openEditor(trigger, bill) {
    opener = trigger;
    editingId = bill?.id;
    byId('editor-title').textContent = bill ? 'Edit bill' : 'Add bill';
    byId('payee').value = bill?.payee ?? '';
    byId('dueDate').value = bill?.dueDate ?? dateFilter.value;
    byId('amount').value = bill?.amountCents == null ? '' : (bill.amountCents / 100).toFixed(2);
    original = readDraft();
    showErrors();
    editor.showModal();
    byId('payee').focus();
}

function closeEditor() {
    editor.close();
    const replacement = list.querySelector(`[data-bill-id="${editingId}"]`);
    (opener.isConnected ? opener : replacement ?? byId('add')).focus();
}

function requestClose() {
    if (!hasChanges(original, readDraft())) {
        closeEditor();
        return;
    }
    confirmation.returnValue = 'continue';
    confirmation.showModal();
}

/* ========================================================================
   4) Event handlers and initial render
============================================================================ */
byId('add').onclick = event => openEditor(event.currentTarget);
byId('cancel').onclick = requestClose;
dateFilter.onchange = render;

editor.addEventListener('cancel', event => {
    event.preventDefault();
    requestClose();
});
confirmation.addEventListener('close', () => {
    if (confirmation.returnValue === 'discard') closeEditor();
});

form.addEventListener('submit', event => {
    event.preventDefault();
    const result = validateBill(readDraft());
    if (result.errors) {
        showErrors(result.errors);
        return;
    }

    if (editingId === undefined) {
        bills.push({ id: nextId++, ...result.bill });
    } else {
        const index = bills.findIndex(bill => bill.id === editingId);
        bills[index] = { id: editingId, ...result.bill };
    }
    render();
    closeEditor();
    const week = weekRange(dateFilter.value);
    const due = new Date(result.bill.dueDate + 'T00:00:00Z');
    status.textContent = week && (due < week.start || due > week.end)
        ? 'Bill saved for a date outside the selected week.'
        : 'Bill saved.';
});

dateFilter.value = '2026-12-14';
render();
