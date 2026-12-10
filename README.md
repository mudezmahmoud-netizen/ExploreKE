# ExploreKE – Discover the Beauty of Kenya 🇰🇪

ExploreKE is a travel discovery and trip-planning platform designed to help users discover beautiful destinations across Kenya, explore local activities, find accommodation, and plan memorable trips.

The platform brings travel inspiration and trip planning together in one place, providing a convenient way to explore Kenya.

## Features

### Customer Features

- Browse and discover destinations across Kenya.
- Explore accommodation options.
- Discover activities and travel experiences.
- Register and log in securely using Firebase Authentication.
- Save favourite destinations and accommodation.
- Submit accommodation booking requests.
- Create, edit, and delete planned trips.
- Manage bookings and view saved destinations.
- View and manage personal profile information.
- Submit enquiries through the Contact page.

### Admin Features

- Admin dashboard with platform statistics.
- Manage accommodation listings.
- View and manage customer records.
- Manage accommodation bookings.
- View and manage contact messages.
- Mark accommodation as unavailable when necessary.

### Other Features

- Responsive design for desktop, tablet, and mobile.
- Destination search and filtering.
- Firebase Authentication and Cloud Firestore integration.
- User-friendly navigation and interface.
- Separate customer and administrator dashboards.

## Technologies Used

- **React** – Building the user interface.
- **JavaScript** – Application functionality.
- **Vite** – Development server and production build.
- **Tailwind CSS** – Styling and responsive layouts.
- **Firebase Authentication** – User registration and login.
- **Cloud Firestore** – Storing application data.
- **Lucide React** – Icons.
- **React Router** – Application navigation.

## Project Structure

The project is organized into reusable components, pages, and supporting files.

```text
ExploreKE/
├──functions
├── public/
│   └── images/
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── pages/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── server
├── License
├── firebase/
├── screenshots/
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

_Note: This is a representative structure. Some folders and files may differ in the actual project._

## Getting Started

Follow these instructions to run ExploreKE on your computer.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- Visual Studio Code (recommended)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/mudezmahmoud-netizen/ExploreKE.git
```

2. Navigate into the project folder:

```bash
cd ExploreKE
```

3. Install dependencies:

```bash
npm install
```

4. Configure Firebase using your own Firebase project configuration.

5. Start the development server:

```bash
npm run dev
```

6. Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```
## Integrated AI backend
ExploreKE uses Google gemini authentication .

## Firebase Configuration

ExploreKE uses Firebase services for authentication and data storage.

To configure Firebase:

1. Create or open a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a web application.
3. Configure Firebase in the project's Firebase configuration file.
4. Enable the authentication providers used by the application.
5. Create a Cloud Firestore database.
6. Configure Firestore security rules to protect user and administrator data.

**Security note:** Never upload private service account credentials or other sensitive secrets to GitHub. Protect administrator privileges and use appropriate Firestore security rules.

## Building for Production

To create an optimized production build, run:

```bash
npm run build
```

Vite generates the production-ready files inside the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## Deployment

ExploreKE is deployed using Firebase Hosting.

**Live Website:** https://exploreke-a50d4.web.app

**GitHub Repository:** https://github.com/mudezmahmoud-netizen/ExploreKE

## Screenshots

The following screenshots demonstrate the main pages and features of ExploreKE.

### Homepage

![ExploreKE Homepage](screenshots/homepage.png)

### About Page

![ExploreKE About Page](screenshots/Aboutpage.png)

### Contact Page

![ExploreKE Contact Page](<screenshots/Contact page.png>)

### Customer Dashboard

![ExploreKE Customer Dashboard](<screenshots/Customer Dashboardpage.png>)

### Admin Dashboard

![ExploreKE Admin Dashboard](<screenshots/1. Admin Dashboardpage.png>)

### Login page

![ExploreKE Loginpage](screenshots/Loginpage.png)

### Register page

![ExploreKE Registerpage](screenshots/Registerpage.png)

## Project Objectives

The main objectives of ExploreKE are:

- Promote tourism and travel discovery in Kenya.
- Help users find interesting destinations and activities.
- Make trip planning easier and more convenient.
- Provide an organized accommodation discovery and booking experience.
- Demonstrate practical frontend development and Firebase integration skills.

## Author

**Name:** Mahmoud Mohamed

**Project:** ExploreKE – Travel Discovery Platform

**Project Type:** Frontend Capstone Project

## License

This project is licensed under the MIT License.

Copyright (c) 2026 mudezmahmoud-netizen

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

Made with love for exploring Kenya. 🇰🇪
