
# ShareBite AI — API Documentation

## 1. Overview

The ShareBite AI backend provides REST APIs for user authentication, food donation management, donation requests, organization profiles, and machine learning-based matching.

**Base URL (local development):**

```text
http://localhost:5000/api
```

**Content Type:**

```text
application/json
```

For donation image uploads, use `multipart/form-data`.

## 2. Authentication

ShareBite AI uses JSON Web Tokens (JWT) stored in HTTP-only cookies.

After successful login, the authentication cookie is automatically included in subsequent requests when credentials are enabled.

Protected endpoints require an authenticated user. Some endpoints also require a specific user role:

- `donor`
- `recipient`

### Authentication Endpoints

| Method | Endpoint           | Description                             |
| ------ | ------------------ | --------------------------------------- |
| POST   | `/auth/register` | Register a new account                  |
| POST   | `/auth/login`    | Log in                                  |
| GET    | `/auth/me`       | Retrieve the current authenticated user |
| POST   | `/auth/logout`   | Log out                                 |

### Register

**POST** `/auth/register`

Registers a new donor or recipient account.

Example request:

```json
{
  "fullName": "Example User",
  "email": "user@example.com",
  "password": "StrongPassword123",
  "role": "donor",
  "phone": "03001234567"
}
```

The role must be supported by the application.

### Login

**POST** `/auth/login`

Example request:

```json
{
  "email": "user@example.com",
  "password": "StrongPassword123"
}
```

A successful login establishes the authentication cookie.

### Current User

**GET** `/auth/me`

Returns the authenticated user's information.

### Logout

**POST** `/auth/logout`

Logs out the current user and clears the authentication cookie.

## 3. Food Donation APIs

Donation endpoints allow donors to publish and manage surplus food donations and allow recipient organizations to browse available donations.

### Create Donation

**POST** `/donations`

**Role:** Donor

Creates a new food donation.

Request format: `multipart/form-data`

Supported information includes:

- Food name
- Food category
- Quantity and measurement unit
- Preparation time
- Collection deadline
- Storage temperature
- Allergens
- Pickup address
- Pickup instructions
- Food declaration
- Donation image

The image is uploaded to Cloudinary.

### Get Available Donations

**GET** `/donations`

**Role:** Recipient

Retrieves available food donations for recipient organizations.

### Get My Donations

**GET** `/donations/my`

**Role:** Donor

Retrieves donations created by the authenticated donor.

### Get Donation Details

**GET** `/donations/:id`

Retrieves a donation using its ID.

### Update Donation

**PUT** `/donations/:id`

Updates an existing donation.

The authenticated donor must have permission to update the donation.

## 4. Donation Request APIs

These endpoints manage requests submitted by recipient organizations for available food donations.

### Create Request

**POST** `/requests`

**Role:** Recipient

Submits a request for a food donation.

### Get My Requests

**GET** `/requests/my`

**Role:** Recipient

Retrieves requests submitted by the authenticated organization.

### Get Received Requests

**GET** `/requests/received`

**Role:** Donor

Retrieves requests received for the donor's donations.

### Approve Request

**PATCH** `/requests/:id/approve`

**Role:** Donor

Approves a donation request.

### Reject Request

**PATCH** `/requests/:id/reject`

**Role:** Donor

Rejects a donation request.

When a request is approved, the corresponding donation is reserved. Other pending requests for that donation are handled by the backend request-management logic.

## 5. Organization APIs

Organization endpoints allow users to create, retrieve, and update organization information.

### Create Organization

**POST** `/organizations`

Creates an organization profile.

### Get My Organization

**GET** `/organizations/my`

Retrieves the authenticated user's organization profile.

### Update My Organization

**PUT** `/organizations/my`

Updates the authenticated user's organization information.

Organization information can include:

- Organization name and type
- Registration details
- Contact information
- Address, city, and province
- Food categories
- Required quantities
- Dietary requirements
- Storage and pickup information

## 6. Machine Learning Matching APIs

The backend provides matching endpoints that communicate with the Python ML service.

### Donor Matching

**GET** `/matching/donor`

**Role:** Donor

Retrieves recipient organization recommendations for the donor's available donations.

The response includes donation information and compatible recipient recommendations.

### Recipient Matching

**GET** `/matching/recipient`

**Role:** Recipient

Retrieves food donation recommendations for the recipient organization.

The response includes donation information, match scores, and compatibility information.

The matching model uses a Random Forest classifier trained on a synthetically generated dataset. Its scores represent model-based compatibility estimates, not guaranteed outcomes or calibrated probabilities.

## 7. ML Service APIs

The Python FastAPI service provides machine learning functionality.

**Default local URL:**

```text
http://localhost:8000
```

Interactive API documentation is available at:

```text
http://localhost:8000/docs
```

The matching service includes prediction and ranking functionality. Its exact route paths and request schemas should be verified against the FastAPI route definitions.

## 8. Health Check

### Backend Health Check

**GET** `/health`

Full local URL:

```text
http://localhost:5000/api/health
```

Used to check whether the backend server is responding.

## 9. Authentication and Request Notes

- Protected endpoints require a valid authentication cookie.
- Donor-only endpoints require the donor role.
- Recipient-only endpoints require the recipient role.
- Requests containing images must use `multipart/form-data`.
- Other JSON-based requests should use `Content-Type: application/json`.
- API errors are returned by the backend error-handling middleware.
- Resource IDs must be valid MongoDB document IDs.

## 10. Important Notes

This document describes the principal API routes implemented for ShareBite AI.

Before production release, verify all request fields, response structures, validation rules, status codes, and error messages against the current backend controllers and route files.
