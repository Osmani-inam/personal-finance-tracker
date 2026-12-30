# Personal Finance Tracker

A full-stack personal finance tracker built with Java and Spring Boot.
Track income and expenses, see category charts, a 6-month income vs expense
trend, this-month totals and your savings rate.

**Backend:** Java 17, Spring Boot 3, Spring Data JPA, MySQL, REST APIs, validation
**Frontend:** HTML, CSS, vanilla JavaScript, Chart.js (responsive, dark mode)

## Features
- Add, edit and delete income/expense transactions
- Search by title, category or note; filter by type and month
- Dashboard: total income, total expense, balance, savings rate, top spending category
- Expenses-by-category doughnut chart and last-6-months bar chart
- Dark mode, mobile responsive

## Run locally
1. Install JDK 17, Maven and MySQL.
2. Set environment variables (never write a real password in code):
   - `DB_URL` (optional, defaults to local `finance_tracker` database)
   - `DB_USERNAME`
   - `DB_PASSWORD`
3. Run: `mvn spring-boot:run`
4. Open http://localhost:8080

## API
- `GET /api/transactions?type=&category=&month=yyyy-MM&search=`
- `GET /api/transactions/summary`
- `POST /api/transactions`
- `PUT /api/transactions/{id}`
- `DELETE /api/transactions/{id}`

## Deploy
A `Dockerfile` is included. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
(and `PORT` if your host provides one) as environment variables on the host.
