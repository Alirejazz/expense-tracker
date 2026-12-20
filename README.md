# Expense Tracker

A personal finance web app for tracking income and expenses, built with **FastAPI** and **SQLite**, with a Persian (RTL) dashboard.

## Features
- Add income and expense transactions (title, amount, type, category)
- View the full transaction history in a table
- Delete transactions from the dashboard
- Dashboard summary: total income, total expense and balance
- REST API with filtering by type and category
- API endpoints to update and delete transactions
- Expense totals, count and average per category

## Tech Stack
- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic
- **Database:** SQLite
- **Frontend:** HTML, CSS, JavaScript (Vanilla)

## Getting Started

```bash
git clone https://github.com/Alirejazz/expense-tracker.git
cd expense-tracker
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Then open http://127.0.0.1:8000 in your browser.
Interactive API docs: http://127.0.0.1:8000/docs

The SQLite database (`expense.db`) is created automatically on the first run.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /transactions/ | List transactions (optional filters: `transaction_type`, `category`) |
| POST | /transactions/ | Create a transaction |
| PUT | /transactions/{id} | Update a transaction |
| DELETE | /transactions/{id} | Delete a transaction |
| GET | /transactions/summary | Total income, total expense, balance |
| GET | /transactions/summary/categories | Expense total, count and average per category |

## Project Structure

```
app/
  main.py
  database.py
  models.py
  routers/transactions.py
  schemas/transaction.py
static/
  index.html
  script.js
  style.css
```
## Screenshots

![Dashboard](Screenshot 1405-09-29 at 21.59.08.png)
