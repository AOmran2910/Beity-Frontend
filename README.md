# Beity Frontend

Beity is a booking website for licensed holiday homes in Egypt. Guests can search for homes, see the details and the licence number of each home, check if their dates are free and send a booking request. Hosts add their homes and answer booking requests from the Host Dashboard. Admins approve or reject homes after checking the licence, manage users and read the security log from the Admin Panel.

This is the frontend. It is built with plain HTML, CSS and JavaScript on top of the lab project frontend-base. Every page talks to the Beity backend with fetch() and sends the login cookie with credentials: 'include'.

## 3rd party plugins

No 3rd party plugins or libraries are used. The pages only use HTML, CSS and the JavaScript that is built into the browser (fetch). The VS Code extension Live Server is used to open the pages.

## Pages

- index.html - home page, search and last viewed home
- listing.html - home details, check dates and book
- signup.html and login.html - create an account and log in
- home.html - my account and my bookings
- host.html - host dashboard
- admin.html - admin panel

## How to run

1. Start the Beity backend first (it runs on http://127.0.0.1:5000).
2. Open this folder in VS Code.
3. Right click index.html and choose "Open with Live Server".
4. The website must open at http://127.0.0.1:5500 because the backend only allows this address.
