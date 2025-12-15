# Cyethack Solutions - Admin Panel Documentation

This repository contains the **Admin Panel** code for **Cyethack Solutions**, built using [Next.js 15+](https://nextjs.org/) (App Router). It serves as the dashboard for managing content, users, and viewing analytics for the platform.

## 🚀 Getting Started

### Prerequisites

-   **Node.js**: v18.0.0 or higher.
-   **npm**: (Node Package Manager).

### Installation

1.  **Navigate to the admin directory:**
    ```bash
    cd admin
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

## 🛠 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | **Development Mode**: Starts the local dev server at `http://localhost:3001` (or next available port). |
| `npm run build` | **Production Build**: Compiles the application for production. |
| `npm start` | **Production Server**: Starts the built application. |
| `npm run lint` | **Linting**: Runs ESLint. |

## 🌍 Environment Variables

Create a `.env` file in the `admin/` directory with the following:

```env
NEXT_PUBLIC_API_ENDPOINT=http://localhost:5000/api
```
*Note: This must point to your running Backend instance.*

## 🏗 Project Structure

```
admin/
├── app/                  # App Router Pages
│   ├── dashboard/        # Authenticated Dashboard Routes
│   │   ├── users/        # User Management
│   │   ├── jobs/         # Career/Job Listings
│   │   ├── pricing/      # Pricing management
│   │   ├── news/         # News and Product Updates
│   │   └── ...           # Other feature routes
│   ├── layout.js         # Root Layout
│   └── page.js           # Login Page
├── components/           # Reusable Admin Components
│   ├── Sidebar.js        # Main Navigation
│   ├── DataTable.js      # Universal Table with sort/filter
│   ├── AnalyticsCharts.js# Visualizations (using Recharts)
│   └── Modal.js          # Popups for Create/Edit actions
├── context/              # React Context (Auth State)
└── public/               # Static assets
```

## 🔑 Key Features

1.  **Authentication**: Secure login page (`/`) protecting all dashboard routes.
2.  **Dashboard Home**: Overview of platform metrics (Traffic, Users, conversions).
3.  **Content Management**:
    -   **Jobs**: Create, update, and delete job postings.
    -   **News & Updates**: Manage company announcements and product release notes.
    -   **Pricing**: Update service pricing tiers dynamically.
    -   **FAQs**: Manage Frequently Asked Questions displayed on the main site.
4.  **User Management**: View and export registered users / leads.
5.  **Analytics**: Visual charts showing traffic trends, user growth, and geographic distribution.

## 💻 Tech Stack

-   **Framework**: Next.js 16 (App Router)
-   **Styling**: Tailwind CSS v4
-   **Charts**: Recharts
-   **Icons**: Lucide React
-   **Notifications**: Sonner
-   **HTTP Client**: Axios
-   **Auth State**: React Context API + js-cookie

## 📝 SOP: Adding a New Management Module

1.  **Create Route**: Add a new folder in `app/dashboard/[feature-name]/page.js`.
2.  **Add Sidebar Link**: Update `components/Sidebar.js` to include the new route in the navigation menu.
3.  **Build UI**:
    -   Use `DataTable` component to display data.
    -   Use `Modal` component for "Add New" forms.
    -   Connect to backend APIs using `axios`.
4.  **Test**: Ensure the API endpoint exists in the backend and permissions are handled.

---
**Cyethack Solutions** - *Securing the Digital Future*
