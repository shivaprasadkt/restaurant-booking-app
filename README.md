# Gourmet Bookings

![Home Page Screenshot](./assets/home.png)

A full-stack, premium restaurant reservation system. It features a modern, glassmorphism-inspired dark mode UI for the customers, and a secure backend powered by Node.js, Express, and PostgreSQL. It also includes an integrated Admin Dashboard for managing all incoming bookings.

![Admin Dashboard Screenshot](./assets/admin.png)  

## 🌟 Features

- **Dynamic Booking System**: Customers can search for available tables based on their party size, date, and time.
- **Double-booking Prevention**: The backend ensures that a table is never booked by two different parties at the exact same date and time.
- **Admin Dashboard**: A secure, password-protected portal (`/admin.html`) where restaurant managers can view a comprehensive list of all reservations.
- **Modern UI**: Built with pure CSS and Vanilla JavaScript, featuring glassmorphism cards, smooth animations, and a sleek dark gradient background.
- **PostgreSQL Ready**: The database layer uses `pg` making it production-ready and fully compatible with cloud hosting providers like Render.

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (No frameworks)
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (`pg` library)

## 🚀 How to Run Locally

If you'd like to test or develop this project on your own machine, follow these steps:

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- A PostgreSQL database (local or cloud-hosted)

### Installation
1. **Clone the repository:**
   ```bash
   git clone https://github.com/shivaprasadkt/restaurant-booking-app.git
   cd restaurant-booking-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add your Postgres Connection URL:
   ```env
   DATABASE_URL=postgresql://username:password@hostname/database_name
   ```

4. **Start the server:**
   ```bash
   npm start
   ```
   *The server will automatically detect if the database tables need to be created and seeded with default restaurant tables.*

5. **Open the App:**
   Visit `http://localhost:3000` in your browser.

## 🔐 Admin Access
To view the admin dashboard locally:
1. Navigate to `http://localhost:3000/admin.html` (Or click "Admin Login" in the top right).
2. Enter the password: `Admin`

## 📝 License
This project is open-source and available under the MIT License.
