# SpendWise API (Express App)

Written by **Piyush Warule** for Queensland University of Technology, IFN666 Web and Mobile Application Development.

## Purpose

The **SpendWise API** is a backend service built using **Express.js** that helps users manage their personal finances. It allows users to categorize expenses, track earnings, set monthly budgets, and view summaries — all while ensuring secure access via authentication. This backend is part of a decoupled client-server web application built for real-world use in expense tracking.

---

## API Endpoints

### **Authentication**
- `POST /api/auth/register` – Register a new user.
- `POST /api/auth/login` – Login an existing user and receive a JWT token.

### **Categories**
- `GET /api/categories` – Retrieve all categories.
- `POST /api/categories` – Create a new category.
- `GET /api/categories/:id` – Get a specific category by ID.
- `PUT /api/categories/:id` – Update a category.
- `DELETE /api/categories/:id` – Delete a category.

### **Expenses**
- `GET /api/expenses` – Retrieve all expenses.
- `POST /api/expenses` – Create a new expense.
- `GET /api/expenses/:id` – Get an expense by ID.
- `PUT /api/expenses/:id` – Update an expense.
- `DELETE /api/expenses/:id` – Delete an expense.

### **Earnings**
- `GET /api/earnings` – List all earnings.
- `POST /api/earnings` – Add a new earning.
- `GET /api/earnings/:id` – Get an earning by ID.
- `PUT /api/earnings/:id` – Update an earning.
- `DELETE /api/earnings/:id` – Delete an earning.

### **Budgets**
- `GET /api/budgets` – Retrieve all budgets.
- `POST /api/budgets` – Set a new budget.
- `GET /api/budgets/:id` – Get a budget by ID.
- `PUT /api/budgets/:id` – Update a budget.
- `DELETE /api/budgets/:id` – Delete a budget.

### **Monthly Summary**
- `GET /api/summary` – Get summary of total earnings, expenses, and budgets for a selected month.

---

## How to Contribute

We welcome contributions to the development of the SpendWise API.

1. **Fork** the repository.
2. **Create a new branch** for your feature.
3. Commit your changes with clear commit messages.
4. Push the branch to your forked repo.
5. Submit a **Pull Request** for review.

Ensure all new code follows the existing format, is tested, and well-documented.

---

## Features

- **User Authentication** using JWT
- **CRUD Operations** for categories, earnings, expenses, and budgets
- **Monthly Summary Endpoint** to aggregate financial data
- **Pagination** on large lists to improve performance
- **Query Filtering** (e.g., filter expenses by month/title)
- **Input Validation** to prevent invalid data
- **Rate Limiting** to protect against spam or overuse
- **Secure MongoDB Integration** via Mongoose

---

## Dependencies

SpendWise uses the following main packages:

- `express` – Web framework
- `mongoose` – MongoDB ODM
- `jsonwebtoken` – JWT token handling
- `bcryptjs` – Password hashing
- `dotenv` – Environment variable management
- `express-validator` – Input validation
- `express-rate-limit` – Rate limiting
- `cors`, `morgan` – Middleware for requests/logs

To install:
npm install

## Application Architecture

The **SpendWise API** follows a **RESTful architecture** with the following structure:

- **Express.js** handles routing and middleware.
- **Mongoose** connects and queries MongoDB.
- **JWT Authentication** used for secure authentication.
- **Middleware** applied for validation, logging, auth, and rate limiting.
- **Modular code** separated into routes, controllers, models, middleware, and utilities.

### Folder Structure:
```
/controllers     # Business logic (expenses, earnings, auth, etc.)
/models          # Mongoose schemas (User, Category, Expense, etc.)
/routes          # Express route handlers per entity
/middleware      # Auth, validation, and rate limit logic
/utils           # Reusable helper functions used across controllers
```

## How to Report Issues

To report an issue with the **SpendWise API**, follow these steps:

1. **Check for open issues first** 
2. If not found, create a new issue with:
   - **Description**.
   - **Steps to reproduce** 
   - **Expected vs actual outcome** 
   - **Any error logs or screenshots** 
3. We’ll review and respond promptly.