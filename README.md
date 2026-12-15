# SupplyTrack – School Supplies Inventory System

## About the Project

**SupplyTrack** is a School Supplies Inventory System designed to help users manage and monitor school supply records efficiently. It provides a simple interface for tracking available supplies, organizing inventory, and monitoring stock quantities.

## Features

- Admin login and authentication
- Add new school supplies
- View inventory records
- Edit existing supply information
- Delete supply records
- Search supplies
- Monitor total supplies and quantities
- Identify low-stock items
- Secure session-based access

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MySQL
- bcryptjs
- express-session

## Requirements

- Node.js and npm
- WAMP Server or another MySQL/MariaDB server
- A web browser

## Installation and Setup

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Install the dependencies:

   ```bash
   npm install
   ```

4. Start your MySQL server.
5. Create a database named `supplytrack_db`.
6. Create the required `supplies` and `admins` tables.
7. Configure the database connection in `database.js`.
8. Create a `.env` file in the project root and add your own session secret:

   ```env
   SESSION_SECRET=your_private_session_secret
   ```

9. Create an administrator account with a bcrypt-hashed password in the `admins` table. Do not share or commit administrator credentials.

## Running the System

Start the application using:

```bash
npm start
```

### Live Website

Open your browser and visit:

https://finalproject-web-21ax.onrender.com
## Project Information

**Project Name:** SupplyTrack  
**Project Type:** School Supplies Inventory System  
**Database:** supplytrack_db
