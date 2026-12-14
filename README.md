# hostelHub (elkahub)

A subscription marketplace backend that connects vendors in El-Kanemi hostel with the residents who buy from them.

Vendors pay a monthly subscription to advertise their goods and services. Residents browse the listings and pay vendors directly, so the app handles vendor subscriptions, not buyer orders.

## How it works

- **Vendors subscribe monthly** through Paystack. Only vendors with an active subscription can post.
- **Lapsed subscriptions hide listings.** When a vendor's paid period runs out, their products stop showing until they renew.
- **Listings are adverts, not orders.** There is no cart, checkout or stock count. Residents contact the vendor and pay them directly.
- **Vendors must upload products** before they appear publicly, which filters out empty or prank accounts.

## Features

- **Subscriptions with Paystack:** a monthly plan, payment initialisation and verification, and a webhook that checks Paystack's signature before trusting an event. Renewals extend the vendor's `paidUntil` date.
- **Cancelling a subscription:** vendors can turn off renewal through the API. <!-- TODO: describe re-enabling once it's built -->
- **Authentication:** JWT bearer tokens, with separate roles for vendors and residents.
- **Email verification and password reset:** codes are sent by email (Brevo SMTP through Nodemailer), stored hashed, expire after 10 minutes and allow at most 5 attempts.
- **Product images on AWS S3** (eu-west-1).
- **Security and logging:** helmet, cors, express-rate-limit, express-validator and morgan.
- **Tests** with Jest and Supertest.

## Tech stack

| Area | Tools |
| --- | --- |
| Server | Node.js, Express |
| Database | MongoDB with Mongoose |
| Payments | Paystack subscriptions, called with Axios |
| Storage | AWS S3 |
| Email | Nodemailer with Brevo SMTP |
| Testing | Jest, Supertest |

## Running it locally

```bash
git clone https://github.com/usmansalifu34-pixel/hostelHub.git
cd hostelHub
npm install
npm run dev
```

Create a `.env` file in the project folder with the variables listed below before you start the server.

The server listens on port 3000. To receive Paystack webhooks while developing, expose it with ngrok and set the ngrok URL as the webhook URL in your Paystack dashboard.

### Environment variables

<!-- TODO: replace with the exact variable names from your .env -->

You'll need values for: the MongoDB connection string, the JWT secret and lifetime, the Paystack secret key and plan code, the AWS credentials, S3 bucket name and region, and the Brevo SMTP login.

## API

All routes are under `/market/v1`.

<!-- TODO: list your routes, for example:
| Method | Route | What it does |
| --- | --- | --- |
| POST | /auth/register | Create a vendor or resident account |
| POST | /payment/init | Start a vendor subscription |
-->

## Status

In active development. Planned next: vendor business hours (open/closed), re-enabling a cancelled subscription, and deployment.

## Author

Built by [Salifu Usman Usman](https://github.com/usmansalifu34-pixel) · [LinkedIn](https://www.linkedin.com/in/usman-s-307150392/)