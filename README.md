# OneCup Queue System

[![CI](https://github.com/binnahv/OneCup-WebSite/actions/workflows/ci.yml/badge.svg)](https://github.com/binnahv/OneCup-WebSite/actions/workflows/ci.yml)

A web application designed to manage both **table reservations** and a **waiting queue** for the OneCup cafeteria.

## Description

This project implements a complete system that allows users to:

- Make and manage table reservations.
- Join a queue when no tables are available.
- Check and confirm reservation or queue status.

## Features

- **Quick queue (QR code)**: customers scan a QR code at the door (`/fila`), type only **name and phone** and wait. Staff call them by name or phone when their turn is near.
- **Live position**: the queue screen updates by itself and shows when it's the customer's turn.
- **Table reservation**: pick the day on a calendar and a time slot (morning, afternoon, evening). E-mail is optional.
- **Manage reservation**: with **phone + 6-digit access code** the customer can view, edit or cancel.
- **Light and dark themes**, mobile-first layout with bottom-sheet modals and a coffee cup loading animation.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- HTML, CSS, JavaScript

## Getting Started

For installation and usage instructions, refer to the [Installation Guide](INSTALLATION.md).

```bash
npm install
cp .env.example .env   # fill in MONGODB_URI
npm run dev
```

## Project Documentation

| Document | Description |
|----------|-------------|
| [Installation Guide](INSTALLATION.md) | How to run the project locally |
| [API Reference](API_REFERENCE.md) | Available endpoints |
| [Contributing](CONTRIBUTING.md) | How to contribute |
| [Commit Convention](docs/CONVENTIONAL_COMMITS.md) | Conventional Commits rules (pt-BR) |
| [Workflow](docs/WORKFLOW.md) | Branches, PRs, Definition of Done, versioning (pt-BR) |
| [Sprints](docs/sprints/) | Sprint planning and retrospectives (pt-BR) |
| [Roadmap](ROADMAP.md) | Upcoming releases (pt-BR) |
| [Changelog](CHANGELOG.md) | Version history (pt-BR) |

---

## Business Rules

- **Reservation Priority**: Reservations are handled on a first-come, first-served basis. Users can book a table for a specific date and time, subject to availability.
- **Queue System**: If no tables are available, users can join a waiting queue. The queue operates in order of arrival.
- **Notifications**: Users are notified (via the application interface) when their reservation is confirmed or when their turn in the queue arrives.
- **Reservation Limits**: Each phone number can hold only one upcoming reservation at a time.
- **Identification**: phone number identifies the customer; e-mail is optional. Reservations are protected by a 6-digit access code shown once after booking.
- **Preferential service**: people over 60, people with disabilities, pregnant people and people with babies are placed ahead of the regular queue.
- **Cancellation**: Users can cancel reservations or leave the queue at any time.
- **Editing Reservations**: Existing reservations can be edited before the scheduled time, as long as there is availability.
- **No-show Policy**: If a user does not confirm or show up within a grace period, the reservation may be released to the next in the queue.

These rules ensure fair and efficient management of table reservations and the waiting queue in the OneCup cafeteria.
