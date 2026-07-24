# CodeRoom: A Collaborative Code Editor

> A real-time, collaborative code editor built for seamless multiplayer development.

## 📌 Project Overview
CodeRoom is a web-based integrated development environment (IDE) that allows multiple users to write, edit, and collaborate on code simultaneously. 

## 🎨 UI/UX & Design (Design Lead: Tejas)
The visual identity and user interface guidelines for this project are strictly documented. Developers must follow these design tokens:
* **Figma Mockups:** [Insert Figma Link Here]
* **Primary Font:** (e.g., Inter / Fira Code)
* **Global Theme:** Dark Mode default
*(Note to developers: Do not alter the core layout without consulting the Design Lead).*

## 🚀 Deployment (Infrastructure Lead: Omkar)
This project utilizes an automated CI/CD pipeline. 
* **Frontend Hosting:** [Insert Vercel/Netlify Link Here]
* **Backend Hosting:** [Insert Render/Railway Link Here]
* **Database:** MongoDB Atlas (Production Cluster)

## 🐙 Git Workflow & Contribution Rules (Git Lead: Tejas)
We enforce a strict version control protocol to maintain a clean codebase. 

1. **Working Branch:** All current development is being merged directly into the `main` branch. 
2. **Pulling Code:** Always run `git pull origin main` before starting your work for the day to avoid merge conflicts.
3. **Committing Code:** Use clear, descriptive commit messages.
   * `feat:` for new features
   * `fix:` for bug fixes
   * `chore:` for updating dependencies or structural changes
4. **Pushing Code:** Run `git push origin main`. If your push is rejected, it means a teammate has updated the repository. Pull their changes first, merge, and then push again.

## 👨‍💻 Team & Responsibilities
* **Tejas Lohar:** Project Management, UI/UX Design, and Git Operations.
* **Omkar Deshmane:** Frontend Development, Cloud Deployment.
* **Anush Khalate:** Backend Development, System Architecture.
