# Express Cashfree VKYC Sample

This sample app demonstrates how to implement Video Know Your Customer (VKYC) verification using the Cashfree Verification API with Node.js and Express. It is built using HTML for frontend and Express.js for backend, enabling digital customer onboarding with video verification.

## Prerequisites

- Node.js (v14 or later)
- npm
- Cashfree SecureID API credentials

## Setup

1. **Clone the repository and navigate to the project folder:**

   ```bash
   git clone https://github.com/cashfree/secureid-samples.git
   cd node/express
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

## Configuration

**Environment Variables:**

   Create & Open the .env file and set the following environment variables with your Cashfree Verification API credentials:

   ```
   CASHFREE_CLIENT_ID=your_cashfree_client_id
   CASHFREE_CLIENT_SECRET=your_cashfree_client_secret
   CASHFREE_ENVIRONMENT=SANDBOX
   CASHFREE_API_VERSION=2024-12-01
   ```

## Features

- **VKYC Initiation**: Start video verification process for customers
- **User Management**: Create and manage customer profiles
- **Webhook Integration**: Handle real-time VKYC status updates
- **Security Questions**: Configure custom verification questions
- **Status Tracking**: Monitor verification progress and results

## API Endpoints

- `GET /` - Main application interface
- `POST /api/initiate-vkyc` - Initiate VKYC verification process
- `POST /api/get-status` - Get verification status
- `POST /webhooks/vkyc` - Webhook endpoint for Cashfree events

## Webhook Events Supported

- `VKYC_USER_LINK_GENERATED` - User verification link created
- `VKYC_USER_AADHAAR_VERIFIED` - Aadhaar verification completed
- `VKYC_USER_CALL_SCHEDULED` - Verification call scheduled
- `VKYC_USER_CALL_COMPLETED` - Video verification completed
- `DIGILOCKER_VERIFICATION_SUCCESS` - DigiLocker document verified

## Running the App

   Use the following command to start the development server:

   ```bash
   npm start
   ```

   The app will be available at [http://localhost:3000](http://localhost:3000).

## Usage

1. Fill out the customer details form with required information
2. Click "Initiate VKYC" to start the verification process
3. Customer will receive verification link via SMS/WhatsApp
4. Monitor webhook events for real-time status updates
5. Check verification status using the status API endpoint