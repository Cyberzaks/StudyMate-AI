# StudyMate AI

> AI-powered study assistance for faster learning, smarter notes, and better retention.

StudyMate AI is a modern learning platform designed to help students study more effectively by combining intelligent note management, AI-generated summaries, quiz generation, personalized study planning, analytics, and conversational AI in one polished experience. Built with React, TypeScript, Vite, Supabase, and Tailwind CSS, the app is designed to be fast, accessible, and ready for future AI integrations.

## 🎯 Why StudyMate AI?

Students often switch between multiple apps for notes, quizzes, planning, and AI help, which creates friction and reduces focus. StudyMate AI brings these essential tools into one modern, AI-powered platform so studying becomes smarter, faster, and more organized.

## 🚀 Project Status

- **Status:** Active Development
- **Version:** v1.0.0
- **Built for:** OpenAI Build Week 2026

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?style=for-the-badge&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss)
![OpenAI Ready](https://img.shields.io/badge/OpenAI-Ready-412991?style=for-the-badge&logo=openai)

## Table of Contents

- [Why StudyMate AI?](#-why-studymate-ai)
- [Project Status](#-project-status)
- [Features](#features)
- [Demo](#demo)
- [Screenshots](#-screenshots)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Building for Production](#building-for-production)
- [Project Structure](#project-structure)
- [Authentication](#authentication)
- [AI Features](#ai-features)
- [Responsive Design](#responsive-design)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)
- [Acknowledgements](#acknowledgements)

## Features

StudyMate AI includes a rich set of learning tools designed for modern students:

| Feature | Description |
| --- | --- |
| 📝 Notes | Create and organize study notes in a clean workspace |
| 🤖 AI Summaries | Generate concise summaries from long-form content |
| 💬 AI Chat | Ask questions and receive contextual study assistance |
| 🧠 Quiz Generator | Turn notes into revision quizzes and practice prompts |
| 📅 Study Planner | Build structured study schedules with clear goals |
| 📊 Analytics | Track progress and study activity over time |
| 🔐 Authentication | Secure access with email/password and Google sign-in |

## 📸 Screenshots

The following screenshots highlight the main experience areas of the platform:

### Landing Page

![Landing Page](screenshots/Landing-Page.png)

### Dashboard

![Dashboard](screenshots/Dashboard.png)

### Notes

![Notes](screenshots/Notes.png)

### AI Chat

![AI Chat](screenshots/AI-chat.png)

### Quiz Generator

![Quiz Generator](screenshots/Quiz-Generator.png)

### Study Planner

![Study Planner](screenshots/Study-Planner.png)

### Analytics

![Analytics](screenshots/Analytics.png)

### Profile

![Profile](screenshots/profile.png)

## Demo

- **Live Demo**:(https://study-mate-ai-kappa.vercel.app/)
- **Demo Video**:(https://youtu.be/mIO8nxtC9wk)

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- React Icons

### Backend

- Supabase
- PostgreSQL
- Supabase Auth
- Supabase Storage
- Supabase Edge Functions

### AI

- Provider-agnostic architecture
- Configurable AI integration layer for future providers

### Deployment

- Vercel

## Architecture

StudyMate AI follows a modular architecture designed for scalability and maintainability:

- **Frontend**: React and TypeScript power the user interface, routing, and interactive components.
- **Backend**: Supabase provides managed database, authentication, storage, and serverless functionality.
- **Database**: PostgreSQL stores user data, notes, summaries, quizzes, and study history.
- **Authentication**: Supabase Auth handles email/password login, Google OAuth, and protected routes.
- **Edge Functions**: Serverless logic can be used for secure AI-related workflows and integrations.
- **AI Layer**: The app is designed to support different AI providers through an abstraction-friendly service layer.

## Installation

Follow these steps to get the project running locally:

```bash
# TODO: (https://github.com/cyberzaks/StudyMate-AI)
git clone <repository-url>
cd studymate-ai
npm install
```

## Environment Variables

Create a local environment file based on the example below:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_AI_PROVIDER=
```

> Do not commit secrets or private credentials to source control.

## Running Locally

Start the development server:

```bash
npm run dev
```

Then open the local Vite URL in your browser.

## Building for Production

Create a production build:

```bash
npm run build
```

The generated output will be available in the `dist` folder.

## Project Structure

A simplified view of the repository structure:

```text
src/
  components/
  pages/
  services/
  supabase/
  hooks/
  types/
public/
```

- `src/components/` contains reusable UI components.
- `src/pages/` contains route-level pages such as dashboard, auth, and profile.
- `src/services/` contains AI and application service integrations.
- `src/supabase/` contains Supabase client configuration.
- `src/hooks/` contains custom hooks for shared logic.
- `src/types/` defines TypeScript models and interfaces.
- `public/` contains static assets such as the app logo and runtime scripts.

## Authentication

StudyMate AI uses Supabase Authentication to secure the app:

- **Email & Password Authentication**: Users can sign up and log in with credentials.
- **Google OAuth**: Users can authenticate quickly with their Google account.
- **Protected Routes**: Sensitive pages are guarded to ensure only authenticated users can access them.
- **Supabase Authentication**: Authentication state is managed centrally for a consistent experience.

## AI Features

The AI experience is designed to support real study workflows:

- **Summarization**: Convert notes and study material into concise, meaningful summaries.
- **AI Chat**: Interact with an AI assistant to ask questions and get contextual explanations.
- **Quiz Generation**: Turn notes into personalized practice quizzes.
- **Study Planning**: Generate and refine structured study routines based on content and goals.

## Responsive Design

StudyMate AI is built to work smoothly across multiple device sizes:

- **Desktop**: Full-featured dashboard and workspace experience.
- **Tablet**: Optimized layouts for reading, planning, and note review.
- **Mobile**: Touch-friendly navigation and compact interfaces for on-the-go study.

## Roadmap

Planned improvements include:

- Flashcards
- Voice AI
- OCR Notes
- Collaborative Study Groups
- Offline Support
- Native Mobile App

## Contributing

Contributions are welcome. To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Open a pull request with a clear description of the improvement.

Please keep changes focused, well-documented, and consistent with the existing project style.

## 🤖 AI Assistance

This project was developed with assistance from multiple AI tools.

### GitHub Copilot
- Assisted with code completion and refactoring.
- Helped implement UI components and fix bugs.
- Accelerated development across the React + TypeScript codebase.

### OpenAI ChatGPT (GPT-5.6)
- Helped with project planning and architecture.
- Assisted in debugging, feature design, documentation, deployment guidance, and README creation.

### OpenAI Codex
- Used during the final stage of development to verify the development environment and test the Codex workflow.
- A Codex `/feedback` session was generated as required for the OpenAI Build Week submission.

## License

This project is licensed under the MIT License.

```text
MIT License

Copyright (c) 2026 Zakariyya Abdullahi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

## Author

**Author:** Zakariyya Abdullahi

- **GitHub:** TODO: (https://github.com/cyberzaks)
- **LinkedIn:** TODO: (https://linkedIn.com/Zakariyya-abdullahi

 ## 🙏 Acknowledgements

Special thanks to OpenAI Build Week for providing the opportunity to build and showcase StudyMate AI, and to the open-source community whose tools and libraries made this project possible.
