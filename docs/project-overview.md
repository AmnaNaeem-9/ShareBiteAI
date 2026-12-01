
# ShareBite AI — Project Overview

## 1. Introduction

**ShareBite AI — Rescue • Relieve • Nourish**

ShareBite AI is an AI-powered food rescue platform designed to reduce edible food waste and help organizations provide food to communities in need.

The platform connects food donors, including restaurants and bakeries, with recipient organizations such as NGOs, shelters, and community kitchens. It provides a digital space where surplus food can be listed, discovered, requested, and distributed.

By combining a food donation workflow with machine learning-based compatibility recommendations, ShareBite AI aims to make food redistribution more organized and accessible.

## 2. Problem Statement

Edible food is frequently discarded by food businesses and other potential donors, while many communities continue to experience food insecurity.

Several challenges make food redistribution difficult:

- Food donors may not know which nearby organizations need surplus food.
- Recipient organizations may struggle to discover available food donations.
- Communication between donors and recipients can be fragmented.
- Donation information and request statuses may be difficult to manage.
- Matching available food with recipient requirements can require significant manual effort.

ShareBite AI addresses these challenges through a centralized digital food donation platform.

## 3. Proposed Solution

ShareBite AI provides separate experiences for donors and recipient organizations.

Donors can publish surplus food donations with details such as food category, quantity, preparation time, collection deadline, storage temperature, allergens, and pickup information.

Recipient organizations can explore available donations, review their details, and submit requests.

The platform also uses a machine learning-based matching system to generate compatibility recommendations between donations and recipient organizations.

## 4. Project Objectives

The main objectives of ShareBite AI are:

1. Reduce the amount of edible surplus food that goes to waste.
2. Connect food donors with organizations that need food.
3. Simplify the process of publishing and discovering donations.
4. Provide an organized donation request and approval workflow.
5. Use machine learning to support donor-recipient compatibility recommendations.
6. Improve transparency through donation and request management dashboards.
7. Encourage collaboration between food businesses and community organizations.

## 5. Target Users

### Food Donors

Potential donors include:

- Restaurants
- Bakeries
- Food businesses
- Other organizations with suitable surplus food

Donors can publish donations, manage their listings, review requests, and explore recipient recommendations.

### Recipient Organizations

Potential recipients include:

- Non-governmental organizations (NGOs)
- Community kitchens
- Shelters
- Charitable organizations
- Other eligible food-support organizations

Recipients can discover available food, submit donation requests, manage requests, and maintain organization information.

## 6. Core Application Workflows

### Donor Workflow

1. Register or log in as a donor.
2. Complete the organization profile.
3. Publish a surplus food donation.
4. Provide food details and pickup information.
5. View donation history.
6. Explore AI-powered recipient recommendations.
7. Review incoming donation requests.
8. Approve or reject requests.

### Recipient Workflow

1. Register or log in as a recipient organization.
2. Complete the organization profile.
3. Explore available food donations.
4. Review food and pickup details.
5. Submit a request for a suitable donation.
6. Monitor submitted request statuses.
7. Manage organization information and preferences.

## 7. Machine Learning Integration

ShareBite AI incorporates a Random Forest classification model to support donor-recipient compatibility matching.

The model uses donation and organization-related features to estimate compatibility and generate recommendations.

The ML service is developed using Python, FastAPI, Pandas, NumPy, Scikit-learn, and Joblib.

The model is trained using a synthetically generated dataset. Its evaluation results demonstrate performance on those generated examples and do not establish real-world matching accuracy.

## 8. Technology and Architecture

The project consists of three main services:

| Layer         | Technology                  | Responsibility                              |
| ------------- | --------------------------- | ------------------------------------------- |
| Frontend      | React, Vite, JavaScript     | User interfaces and interactions            |
| Backend       | Node.js, Express.js         | APIs, authentication, and application logic |
| Database      | MongoDB Atlas, Mongoose     | Persistent application data                 |
| ML Service    | Python, FastAPI             | Matching predictions and rankings           |
| ML Model      | Scikit-learn, Random Forest | Compatibility classification                |
| Image Storage | Cloudinary                  | Donation image storage                      |
| Email         | Nodemailer                  | Email-based functionality                   |

The frontend communicates with the backend through REST APIs. The backend manages application data through MongoDB Atlas and communicates with the ML service for matching functionality.

## 9. Expected Social Impact

ShareBite AI is designed to support a more efficient connection between surplus food and organizations that serve communities in need.

Its expected benefits include:

- Encouraging food donation instead of unnecessary disposal.
- Making surplus food easier for recipient organizations to discover.
- Improving coordination between donors and recipients.
- Supporting more organized donation requests and approvals.
- Promoting awareness of food waste and food insecurity.

The platform is intended to support food redistribution. Actual food collection, transportation, and safe handling remain responsibilities of the participating organizations.

## 10. Current Project Scope

The current implementation focuses on the core donor and recipient experience.

It includes account authentication, organization profiles, food donation management, donation requests, dashboards, and machine learning-based matching recommendations.

Future versions may expand the platform with more advanced demand forecasting, precise location-based matching, additional food compatibility checks, and enhanced social impact analytics.

## 11. Project Vision

Our vision is to make food redistribution easier, more organized, and more accessible by connecting surplus food with organizations that can put it to good use.

**ShareBite AI — Rescue • Relieve • Nourish.**
