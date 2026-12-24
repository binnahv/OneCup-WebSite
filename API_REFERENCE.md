# API Reference

## Base URL

    http://localhost:3000/api

All bodies are JSON. Errors always return `{ "error": "message in Portuguese" }`.

Phone numbers can be sent with or without a mask (`(11) 98765-4321` or `11987654321`); they are stored as digits only.

---

## Queue (`/queue`)

The queue is meant to be quick: a customer scans a QR code, types **name + phone** and waits. Staff call the customer by name or phone when their turn is near.

Order: **preferential** entries first, then by arrival time.

### Join the queue

- **POST** `/queue`
- **Body**

    ```json
    { "name": "Mariana Souza", "phone": "(11) 98765-4321", "guests": 2, "preferential": false }
    ```

- **201** — returns the public entry plus a `token`. The token is returned **only once**; the browser stores it to edit or leave the queue.

    ```json
    {
      "_id": "6b19...", "name": "Mariana Souza", "phone": "(11) •••••-4321",
      "guests": 2, "preferential": false, "status": "waiting",
      "createdAt": "2026-12-09T21:13:00.000Z", "position": 3,
      "token": "ccb0531193..."
    }
    ```

- **400** invalid data · **409** phone already in the queue

### Get position

- **GET** `/queue/:id`
- **200** — same object as above, without `token`. `position` is `0` when `status` is `notified` (the customer's turn).
- **404** entry not found or already removed

### Edit my data

- **PUT** `/queue/:id`
- **Header** `x-queue-token: <token>`
- **Body** any of `name`, `phone`, `guests`, `preferential`
- **200** updated entry · **401** missing/invalid token · **409** phone already in use

### Leave the queue

- **DELETE** `/queue/:id`
- **Header** `x-queue-token: <token>`
- **200** `{ "message": "Você saiu da fila." }` (the entry is marked as `removed`)

### List active queue (staff)

- **GET** `/queue` — active entries (`waiting` and `notified`) in service order.

---

## Reservations (`/reservations`)

No password and no required e-mail. On creation the API returns a **6-digit access code**; with **phone + code** the customer can view, edit or cancel the reservation.

Reservation slots: every 30 minutes from **10:00 to 21:30**, up to 60 days ahead.

### Create a reservation

- **POST** `/reservations`
- **Body** (`email` is optional)

    ```json
    { "name": "Mariana Souza", "phone": "11987654321", "email": "", "guests": 2, "date": "2026-12-12", "time": "19:30" }
    ```

- **201** — reservation plus `accessCode` (returned **only once**)

    ```json
    {
      "_id": "6b19...", "name": "Mariana Souza", "phone": "11987654321",
      "date": "2026-12-12T00:00:00.000Z", "time": "19:30", "guests": 2,
      "status": "pending", "accessCode": "988394"
    }
    ```

- **400** invalid data, date in the past or time outside opening hours
- **409** this phone already has an upcoming reservation

### Access a reservation

- **POST** `/reservations/login`
- **Body** `{ "phone": "11987654321", "code": "988394" }`
- **200** reservation · **401** wrong phone or code · **429** too many wrong attempts (5 per 15 minutes)

### Edit a reservation

- **PUT** `/reservations/:id`
- **Header** `x-access-code: <6-digit code>`
- **Body** any of `name`, `email`, `guests`, `date` + `time`
- **200** updated reservation · **401** invalid code · **404** not found or cancelled

### Cancel a reservation

- **DELETE** `/reservations/:id`
- **Header** `x-access-code: <6-digit code>`
- **200** `{ "message": "Reserva cancelada." }` (kept in the database with `status: "cancelled"`)

### List reservations (staff)

- **GET** `/reservations` — non-cancelled reservations ordered by date and time.

---

## Short URLs

| URL | Opens |
|-----|-------|
| `/fila` | Home with the queue form open (use this in the QR code) |
| `/reservar` | Home with the reservation form open |
| `/minha-reserva` | Home with the "my reservation" form open |

> ⚠️ The staff endpoints (`GET /queue` and `GET /reservations`) are not protected yet. Adding a staff login is planned in the [roadmap](ROADMAP.md).
