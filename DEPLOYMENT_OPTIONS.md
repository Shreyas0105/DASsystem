# Deployment Options (Without MongoDB Atlas)

If you do not want to use MongoDB Atlas (Cloud Database), you have two main options.

## Option 1: "Tunneling" (Ngrok) - Recommended for Demos
You run the app on your **own laptop**, but use a tool called **Ngrok** to give it a public URL (like `https://random-name.ngrok-free.app`).

- **Pros**:
    - Uses your **Local MongoDB** (no setup required).
    - Free and very fast to set up.
    - Great for showing friends or testing.
- **Cons**:
    - Your laptop **must stay on**. If you close it, the site goes down.
    - The URL changes every time you restart (unless you pay).

### How to do it:
1.  Download [Ngrok](https://ngrok.com/download).
2.  Open a terminal and run your app: `npm run dev`.
3.  Open a **second terminal** and run: `ngrok http 5173`.
4.  Copy the `https://...` URL it gives you and send it to your friends.

---

## Option 2: Switch to SQLite (Requires Code Rewrite)
We change the code to use **SQLite** instead of MongoDB. SQLite saves data to a simple file (`database.sqlite`) inside your project folder.

- **Pros**:
    - You can deploy to Render **without** Atlas.
    - The database is just a file.
- **Cons**:
    - **I have to rewrite your database code** (Models, Connection, etc.).
    - On Render's free tier, **data will be lost** every time the server restarts (because free disks are not persistent).

## Summary
- If you want a **permanent** website: You **NEED** a Cloud Database (Atlas is the best free one).
- If you just want to **share it for a few hours**: Use **Ngrok** (Option 1).
