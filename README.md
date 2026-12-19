# BitLedger Personal — Bill Entry Code Sample

**William Brian Richmond · Founder and software engineer, BitGrid Technologies**

BitLedger Personal began with a question from my household’s paper bill notebook: what’s due this week? This standalone sample demonstrates how I translated that question into a bill-entry form and a weekly Dashboard. It uses plain HTML, CSS, and JavaScript and runs without third-party dependencies.

## Run the demo

From the repository folder, run the following with Python 3 and open [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

1. Select **Add bill**, enter a fictional payee, and keep the prefilled due date to show the bill in the displayed week. Leave the amount blank and save. The row shows **Amount unknown**.
2. Edit the bill, enter `0.00`, and save. The row shows **$0.00**.
3. Edit the payee, press **Escape** or select **Cancel**, then choose **Discard changes**. The saved payee stays intact.
4. Try saving with a missing payee or a negative amount. The form retains your draft and focuses the first field with an error.

Choose any calendar date to view its Sunday–Saturday week. Sample records and changes live in memory for the browser session and reset on reload.

## Engineering decisions

- **Money:** Bill amounts use integer cents. An unknown amount is represented by `null` and an explicitly entered zero by `0`.
- **Dates:** Date-only values use UTC calendar arithmetic for week boundaries. A week can span two months or two years.
- **Form state:** The editor keeps a draft separate from saved bills and compares it with its initial values before prompting about unsaved changes. The weekly list is rebuilt from saved records after a successful edit or addition.
- **Code organization:** [bills.mjs](bills.mjs) contains validation, week filtering, and draft comparison. [app.mjs](app.mjs) connects those functions to the form and Dashboard. The tests exercise the functions directly without a browser.

## Run the tests

Use Node.js 20 or later.

```sh
node --test
```

The sample covers one-time bill entry, editing, and weekly display. It uses fictional data and has no backend or persistent storage. For the broader project’s design and prototype testing story, see the [BitLedger Personal case study](https://wbr.it.com/bitledger.php).
