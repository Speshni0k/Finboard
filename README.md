# Finboard — Finance Dashboard

**A responsive banking dashboard built with React from a Figma UI kit.** The design is not mine: I turned the Figma screens into React components, wrote the logic behind every button and form, and made the layout work on tablets and phones.

**Live site:** https://speshni0k.github.io/Finboard/

**Design:** [BankDash – Dashboard UI Kit](https://www.figma.com/community/file/1547191110121915354/bankdash-dashboard-ui-kit-admin-template-dashboard-admin-dashboard) by **Divus Motion** on Figma Community, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

> **Front-end only.** This is a demo of the interface: there is no server, no real login and no real money. All data is mock data, and your changes stay in your own browser. The code is ready for a backend to be added later; see [Adding a backend](#adding-a-backend).

![The dashboard: cards, recent transactions and charts](docs/images/dashboard.png)

## What's inside

Eight pages, and everything on them works without a server. All data comes from a JSON file in the project, and your changes are saved in the browser, so they are still there after a reload.

### Transactions you can search

Type in the search bar at the top and the list filters as you type. Switch between All, Income and Expense, pick one card, and page through the results. Each row has a **Download** button that saves a receipt.

![Transactions page with tabs, card filter and pagination](docs/images/transactions.png)

### Money that actually moves

On the dashboard, pick a contact in **Quick Transfer**, type an amount and press Send. The money leaves the card balance and the transfer appears at the top of the transaction list. Try sending more than you have: the form says no.

### Cards and settings

Add a new card: the form checks the name, the card number (16 digits plus the Luhn check that real banks use) and the expiry date. Block a card from **Card Setting**, and it can no longer send money. In Settings you can edit the profile and upload a photo, change preferences, and change the password.

| Credit Cards | Accounts |
|---|---|
| ![Credit Cards page](docs/images/credit-cards.png) | ![Accounts page](docs/images/accounts.png) |

![Settings page with the profile form](docs/images/settings.png)

### Investments, loans and services

The **Investments** page shows yearly and monthly charts, your investments and trending stocks. On **Loans**, press **Repay** and one monthly payment goes from your card to the loan: "Left to repay" and the totals go down, and the payment appears in your transactions. On **Services**, **View Details** opens a short description of each bank service.

| Investments | Loans |
|---|---|
| ![Investments page](docs/images/investments.png) | ![Loans page](docs/images/loans.png) |

![Services page](docs/images/services.png)

### On phones and tablets

The Figma file also has tablet (1024 px) and phone (375 px) frames, and the small-screen layouts are based on them. On small screens the sidebar hides behind a burger menu, cards slide sideways, and wide tables keep only the main columns.

| Dashboard | Transactions | Loans | Settings |
|---|---|---|---|
| ![Phone dashboard](docs/images/phone-home.png) | ![Phone transactions](docs/images/phone-transactions.png) | ![Phone loans](docs/images/phone-loans.png) | ![Phone settings](docs/images/phone-settings.png) |

## What makes it special

- **Close to the design.** Sizes, colors, fonts and icons come from the Figma file. The charts are rebuilt with Recharts to match it, including the "exploded" pie chart.
- **Interactive charts.** Switch between this week and last week, or half a year and a full year.
- **Reset demo data.** One button in the sidebar brings everything back to the start, so you can try things without fear.
- **Respects the visitor.** Every form field has a label and clear error messages, everything works with a keyboard, and with "reduce motion" switched on the charts appear without animation.
- **No UI library.** Plain CSS with CSS Grid for every page layout.

## Adding a backend

The app was built so that a real backend can be added without rewriting the pages:

- **All data lives in one place,** `src/store.jsx`. The pages never touch the JSON file or `localStorage` directly; they only call actions such as `transfer`, `addCard`, `repayLoan`, `toggleBlock` and `saveProfile`.
- **Each action maps to one API call.** For example, `transfer` becomes `POST /api/transfers`, `repayLoan` becomes `POST /api/loans/{id}/payments`, and loading the page becomes `GET` requests instead of reading `db.json`. The pages stay the same.
- **The data shape is already defined** by `src/data/db.json`, so it can be used as the starting point for the database tables and API responses.

What a backend would add: sign-up and login, accounts stored in a database (for example ASP.NET Core or Node.js with PostgreSQL), validation on the server as well as in the forms, hashed passwords, and card numbers that are never kept in the browser.

## Built with

React 19, Vite, React Router (HashRouter, so links work on GitHub Pages), Recharts and plain CSS. Inter and Lato fonts. Hosted on GitHub Pages, deployed by GitHub Actions. Small unit tests with the Node test runner.

## Run it yourself

1. Install: `npm install`
2. Run: `npm run dev` and open http://localhost:5173/Finboard/

Tests: `npm test`. Production build: `npm run build`.

## Project structure

```
src/
  data/db.json      mock data: cards, transactions, contacts, charts
  store.jsx         app state, saving to localStorage, reset
  components/       layout, charts, bank card, form fields
  pages/            Dashboard, Transactions, Accounts, Investments,
                    CreditCards, Loans, Services, Settings
```

## Credits

- UI design: **Divus Motion**, Figma Community, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes from the original: the brand name is now "Finboard", it is coded as a React app, forms, filters, loan payments and chart switches work, and a few small icons are redrawn. The design has no screen for "My Privileges", so that menu item stays inactive.
- Photos: from the same Figma file.
- This is a portfolio project. It is not a template for sale.
