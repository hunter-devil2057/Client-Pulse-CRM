# ClientPulse CRM

ClientPulse CRM is a professional React business-intake application for managing new client opportunities. It presents a polished client acquisition workflow where users can enter a new business lead, validate the form, submit it through an HTTPS dummy API, and see the local CRM directory update instantly.

## Project Overview

This project is designed as a real-looking business tool for sales, consulting, or service teams that need to qualify incoming client requests. The application simulates a CRM lead intake process for a company that receives project inquiries from clients.

The app uses:

- React with Vite
- Bootstrap for layout and form styling
- Custom CSS animations and responsive design
- Lucide React icons
- Environment variables through `.env`
- HTTPS API integration with JSONPlaceholder
- Client-side validation
- Loading, success, and error handling states

## Dummy API

The project uses:

```bash
https://jsonplaceholder.typicode.com/users
```

The API is configured through the `.env` file:

```bash
VITE_API_BASE_URL=https://jsonplaceholder.typicode.com
VITE_APP_NAME=ClientPulse CRM
```

JSONPlaceholder accepts `POST` requests and returns a simulated created record. It does not permanently save submitted users on the server, so the app also updates the local React state after a successful submission to make the Live Client Directory behave like a real CRM.

## Features

- Attractive animated hero section
- Business-focused client intake form
- Real-time validation for name, email, phone, company, website, budget, and project brief
- Secure HTTPS API check before making requests
- Fetches sample users from the dummy API
- Submits new client data with `POST /users`
- Updates the Live Client Directory immediately after submission
- Dynamic dashboard statistics:
  - visible accounts
  - HTTPS success rate
  - silent failure count
  - submitted intake count
- Loading spinner while fetching API data
- Success message after form submission
- Error alert if the API request fails
- Responsive design for desktop and mobile screens

## Folder Structure

```bash
clientpulse-crm/
├── .env
├── .env.example
├── .gitignore
├── README.md
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Installation

First, go to the project folder:

```bash
cd path/to/clientpulse-crm
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open the local URL printed by Vite, usually:

```bash
http://localhost:5173
```

## Available Scripts

```bash
npm run dev
```

Starts the local development server.

```bash
npm run build
```

Builds the project for production.

```bash
npm run preview
```

Previews the production build locally.

```bash
npm run lint
```

Runs ESLint checks.

## Form Validation

The intake form validates the following fields:

- Contact name must contain at least 3 characters.
- Email must be a valid business email format.
- Phone number must be valid.
- Company name is required.
- Website must start with `https://` or `http://` when provided.
- Budget must be at least `500`.
- Project brief must contain at least 20 characters.

If validation fails, the form displays field-level error messages and prevents submission.

## API Flow

When the app loads:

1. It sends a `GET` request to `/users`.
2. It displays sample clients in the Live Client Directory.
3. It tracks the HTTPS request in the dashboard statistics.

When the form is submitted:

1. The app validates all required fields.
2. It sends a `POST` request to `/users`.
3. It shows a success message when the API returns a response.
4. It adds the submitted client to the local directory immediately.
5. It updates the dashboard statistics and activity feed.

## Error Handling

The app includes proper error handling for:

- Invalid `.env` API URL
- Non-HTTPS API URL
- Failed API requests
- Invalid form input
- Loading states during API calls

If the API request fails, the app displays a clear Bootstrap alert and updates the failure counter.

## Technologies Used

- React
- Vite
- Bootstrap
- Lucide React
- JavaScript
- CSS3
- JSONPlaceholder API

## Notes

JSONPlaceholder is a fake online REST API. It is useful for demos and frontend development, but it does not persist newly submitted data. This project handles that limitation by updating local React state after a successful dummy submission.
