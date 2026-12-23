# NGO Connect – Frontend

## Included modules
- Dashboard overview
- Donation management (add, search, delete)
- Inventory management (add, search, delete, low-stock indicator)
- Volunteer management (add, search, delete, active/inactive status)
- Financial management (income, expenses, balance)
- Transparency report (summary and print/save as PDF)

## Run the project
1. Extract `ngo-management-frontend.zip`.
2. Open the `ngo-management-frontend` folder.
3. Open `index.html` in a browser, or use VS Code Live Server.
4. Try adding records in each module.

## Data storage
This frontend prototype saves data in the browser's Local Storage. It is not yet connected to Java or MySQL. Data is local to the browser/device and is not shared between users.

## Important accounting note
- Money donations are automatically added as income transactions.
- In-kind donations are recorded as estimated values in the donation register, not added to cash income.
- If you separately record a cash donation in Financial Management after entering it in Donations, you may double-count it. Use one entry route for each cash donation.
- Deleting a donation record does not automatically delete its linked income transaction. Review both records if correcting demo data.

## Before real deployment
Add secure authentication and role-based access, server-side validation, audit logs, backups, receipt/document uploads, payment verification, and a proper Java API + MySQL database. Do not store passwords or sensitive donor data in browser Local Storage.


## Demo login
- Email: `admin@ngoconnect.org`
- Password: `admin123`

This is a frontend-only demo login using browser session storage. It is suitable for demonstrating the college-project interface, but it is not secure production authentication. For production, implement authentication in the Java backend and store hashed passwords in MySQL.
