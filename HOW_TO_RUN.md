# How to Run This Project on Another Laptop

If you want to share this project with others, follow these steps to ensure it runs correctly on their machine.

## 1. Prerequisites
The other person MUST have these installed:
- **Node.js** (Download from [nodejs.org](https://nodejs.org/))
- **MongoDB** (Download "MongoDB Community Server" and ensure it is running)

## 2. Preparing the Folder for Sharing
**Before you zip the folder:**
1.  **Delete the `node_modules` folder**.
    - *Why?* It is very large and contains thousands of files. It will be re-installed on the new machine.
2.  **Keep the `.env` file** (or share the credentials separately).
    - *Note:* This file contains your email password. Only share it if you trust the person.

## 3. Running on the New Machine
Once they unzip the folder, they need to do the following:

1.  **Open a Terminal** (Command Prompt or PowerShell) inside the folder.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Start the Server**:
    ```bash
    npm run dev
    ```
4.  **Open the App**:
    - Go to `http://localhost:5173` in their browser.

## Troubleshooting
- **"MongoNetworkError"**: Make sure MongoDB is running on their laptop.
- **"Login Failed"**: Since the database is new on their laptop, they will need to **Sign Up** again. The users you created on your laptop will not be there.
