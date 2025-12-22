# INST 377 Book Tracker
## Contributors

- Ugo Onyejiaka – Backend development, API routes, Supabase integration
- Uche Onyejiaka – Deployment (Vercel), documentation, project setup

## Project Description
A web application for tracking books you want to read, are currently reading, or have finished reading.
The Personal Book Tracker is a web application that allows users to keep track of books they want to read, are currently reading, or have already finished. Users can manually add books, view their saved list, and organize their reading progress in one place.

This project was created as the final project for INST 377: Dynamic Web Applications at the University of Maryland. The main goal of the project is to demonstrate client-side and server-side web development concepts, including APIs, routing, and basic data persistence.

## Target Browsers
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
Mobile browsers may work for basic functionality, but the application is primarily optimized for desktop use.

## Deployment

This application is deployed using Vercel. The production build is connected directly to the GitHub repository, so any changes pushed to the main branch automatically trigger a redeploy.

Environment variables such as the Supabase URL and API key are configured in the Vercel dashboard to ensure secure database access.

The live application can be accessed here:(https://personal-book-tracker-rer1s7b8w-ugos-projects-2fcd7b17.vercel.app/)


---

# Developer Manual

## Intended Audience
This developer manual is intended for future developers who may take over or continue working on the Personal Book Tracker application. Readers are expected to have general knowledge of web development concepts such as JavaScript, Node.js, REST APIs, and basic front-end development, but they do not need prior knowledge of this specific project.

## Installation
1. Clone the repository
2. Install Dependencies (Run `npm install`)
3. Environment Variables Create `.env` file with Supabase credentials This file should contain any required environment variables (such as database or API credentials).
4. Run `npm start`

## Running the Application
- Local: After running npm start, open a browser and navigate to:
http://localhost:3001

- Production: The application is deployed using Vercel. Updates to the main branch can be redeployed through Vercel as needed.

## Testing
No automated tests were implemented for this project. Testing was done manually by navigating through all pages of the application and verifying that features such as adding books and viewing saved books worked as expected.

## API Endpoints
- `GET /api/books` - Retrieves all books currently stored in the database.
- `POST /api/books` - Adds a new book to the database using data sent in the request body.

## Known Bugs
There are no known major bugs at this time. Minor layout issues may occur on smaller screen sizes.

## Future Development
- User authentication and accounts
- Book reviews and ratings
- Reading progress tracking
- Improved mobile responsiveness
- Automated testing
