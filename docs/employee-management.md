# Employee management

Open `/admin/employees`. The old `/admin/attendance` address redirects to Attendance and its POST endpoint remains compatible with existing staff wage submissions.

## Daily workflow

1. Add an employee or edit an imported employee. Set the joining date, daily or monthly rate, weekly off and leave allowances. No email, password or login account is required. Setting a last working date keeps all history and allows final payments.
2. Select Attendance and the date. Choose a status, review day pay, add commission / overtime if required, then save. Notes and Clear attendance are under “Note & corrections”. Future attendance is blocked. Switching dates resets drafts.
3. Record leave with a reason and dates. Approve or reject it from Leave. Approval creates the daily paid/unpaid attendance records and reserves the allowance. Cancellation removes only the generated records and restores the allowance. Existing attendance must be explicitly cleared before approving overlapping leave.
4. In Payroll, select a month. Review unmarked days before paying. Open History for the employee's transaction ledger and annual leave balances. Download a monthly CSV statement or export the filtered payroll sheet.

## Pay and account rules

All amounts are BDT. Daily rate × attendance factor determines day pay. Monthly day rate is monthly salary divided by the calendar days in that month. Present = 100%, half day = 50%, absent/unpaid leave = 0%. Weekly off and holidays default to paid for monthly employees and zero for daily employees; an authorized manager can override day pay. Paid leave uses a full day rate. This is an attendance-based payroll calculation, not an automatic full-month salary credit: unmarked days earn nothing. The page shows the number of missing days. Monthly rates are stored to two decimal places per day and the monthly wage total is rounded once to whole taka; a fully marked month reconciles to the configured monthly salary.

Rates and override pay are saved on the attendance record. Changing an employee's salary does not re-price existing records, including approved future leave. Payroll includes attendance only through the current date in Asia/Dhaka. Future approved leave reserves leave allowance but does not earn wages early.

- **Salary payment:** amount actually paid in cash or by transfer, plus any separately entered loan deduction. Their sum cannot exceed salary due.
- **Salary advance:** money assigned to a specific salary month, counted as already paid for that month. Advances may precede attendance and show “paid ahead” until wages catch up. They do not silently move to another month; select the intended recovery month when recording the advance.
- **Loan issued:** increases the employee's outstanding loan and remains separate from salary paid. Loans can be recovered in multiple salary payments or cash repayments. No interest or automatic recovery schedule is assumed.
- **Loan repaid in cash:** reduces the loan; it does not count as salary paid.
- **Bonus / allowance and salary deduction:** adjust the selected month's earned pay. A deduction requires a reason. These entries do not record a cash transfer.

Salary and advance entries automatically create a linked Salary expense. A salary expense includes the cash amount and loan amount settled through salary. Loans and cash loan repayments do not create operating expenses. Existing manual expenses are not imported or duplicated. Do not manually add a second expense for a payroll payment. Linked salary expenses cannot be deleted directly from Expenses; void the employee transaction instead.

Entries are never deleted. Void records a reason and actor, restores balances and removes the linked expense in one transaction. A loan cannot be voided if that would leave more recovered than issued. A UUID submission token prevents duplicate payments/expenses on retries. Employee row locks serialize attendance, leave decisions and money changes. If past attendance or leave is corrected after payment, any excess already paid is explicitly shown rather than silently erased.

## Leave settings

Casual, sick, annual/earned and unpaid leave are included. Default casual/sick allocations are 10/14 days, editable for the employee's applicable policy. Annual/earned allocation starts at zero and is entered manually, including any opening balance. These are simple calendar-year allocations: earned-leave accrual, eligibility, carry-forward, medical certification, maternity leave calculations, statutory deductions, tax/PF and overtime-rate compliance are not automated. Every calendar date in a leave range counts, including weekly offs and holidays. A request spanning years reserves each year's own days independently. Pending requests do not consume allowance. Approved future requests do.

Sources reviewed for the basic Bangladesh leave categories: [Labour Act, section 116](https://bdlaws.minlaw.gov.bd/act-print-952/section-print-29443.html), [section 117](https://bdlaws.minlaw.gov.bd/act-print-952/section-print-29444.html), and [the official consolidated Act](https://bdlaws.minlaw.gov.bd/act-details-952.html?lang=en). Applicability and earned-leave rules depend on employment and establishment type. Configure allocations accordingly; this module does not claim to be a statutory compliance engine.

## Permissions, migration and performance

`manage_employees` is separate from `manage_pos_accounts`. Super Admin always has access; other roles start disabled and can be granted access from Role Management. The permission covers employee personal data, pay, leave, adjustments, voiding and CSV export; it does not grant role/account administration. All corresponding endpoints, including the legacy attendance address, use the same guard. Responses are private/no-store and Inertia history is encrypted.

The additive migration imports existing staff/admin profiles and links all historical attendance without changing wage or commission amounts. Imported pay rates start at zero for explicit configuration; previous day payments are retained. Deleting a login account no longer deletes employee wage history. Employee records have no hard-delete endpoint.

Lists use server-side pagination (25 rows), employee lookup returns at most 20 names, and account history returns 20 transactions per page. Only the selected tab's data is loaded. Pay and leave summaries use grouped/batched queries rather than per-employee lookups. Date, employee/month and ledger indexes support those queries. CSV export streams batches of 100 employees and neutralizes formula-leading employee names.

Validation uses an isolated SQLite database in tests. Run `DB_CONNECTION=sqlite DB_DATABASE=:memory: DB_URL= CACHE_STORE=array SESSION_DRIVER=array php artisan test` with a valid application key and no cached database configuration. Never run database-refresh tests against business data. Build with `npm run build`; TypeScript check: `npx tsc --noEmit`.
