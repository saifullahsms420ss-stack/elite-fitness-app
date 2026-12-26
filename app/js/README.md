# Elite Fitness app code

`app/index.html` is only the page shell. Styles live in `css/app.css`. The JavaScript is split into modules that load in this order and share one global scope:

| File | What it does |
|---|---|
| core.js | helpers, app state, body map, data access and sync, dialogs, header, routing |
| subs.js | memberships and access lock, phone numbers, login and sign-up |
| home.js | Home screen (member and coach) |
| workout.js | Workout tab: week calendar, plans, live workout, exercise library, plan editor sheets |
| diet.js | diet plans and the diet editor |
| notify.js | push notifications, announcements and greetings, content protection |
| progress.js | member Progress screen |
| coach.js | Clients, Profile and Settings, coach Home, Members progress, money and Excel |
| boot.js | start-up: session, first load, realtime |
| body.js | body weight and measurements, receipts, badges |
| pay.js | UPI and counter payments, approvals |
| face.js | face attendance device (eSSL AiFace Mars) and the Gym tab |
| shop.js | shop, orders, menu and PDF invoices |
| main.js | calls `boot()` once every module has loaded |

A new module must be added in two places: a `<script>` tag in `index.html` (before main.js) and the `SHELL` list in `/sw.js`.
Functions are only available after their file has loaded, so code that runs right away must not call a function from a later file; put it in a function that `boot()` calls instead.
