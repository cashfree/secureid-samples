// Load environment variables from .env file
require("dotenv").config();

// Import required modules
const express = require("express");
const cors = require("cors");
const path = require("path");
const { Cashfree, CFEnvironment } = require("cashfree-verification");

// Initialize the Express app
const app = express();
const PORT = 3000; // Define the port for the server

// Add debugging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  console.log('Request Body:', req.body);
  console.log('Request Headers:', req.headers);
  next();
});

// Middleware for enabling CORS and parsing JSON requests
app.use(cors());
app.use(express.json());

// Serve the HTML file for the root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Initialize Cashfree SDK with environment and credentials

Cashfree.XClientId = process.env.CASHFREE_CLIENT_ID;
Cashfree.XClientSecret = process.env.CASHFREE_CLIENT_SECRET;
Cashfree.XEnvironment = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION' ? Cashfree.Environment.PRODUCTION : Cashfree.Environment.SANDBOX;
Cashfree.XApiVersion = process.env.CASHFREE_API_VERSION;

// API endpoint to initiate VKYC verification process
app.post("/api/initiate-vkyc", async (req, res) => {
  try {
    // Extract user data from request body
    const { name, phone, email, address, salary, fatherName } = req.body;

    // Validate required fields
    if (!name || !phone || !email || !address || !salary || !fatherName) {
      return res.status(400).json({
        error: "Missing required fields",
        details: "Please provide name, phone, email, address, salary, and fatherName"
      });
    }

    // Create user request payload for VKYC verification
    const createUserRequest = {
      phone: phone,
      email: email,
      name: name,
      address: address
    };

    // Create the user using Cashfree SDK
    let createUserResponse;
    try {
      createUserResponse = await Cashfree.VrsCreateUser(Cashfree.XApiVersion, createUserRequest);
      console.log("Create User response :", createUserResponse);
    } catch (createUserError) {
      console.error("VrsCreateUser Error:", createUserError);
      console.error("VrsCreateUser Error Details:", {
        message: createUserError.message,
        status: createUserError.status,
        response: createUserError.response?.data,
        stack: createUserError.stack
      });
      throw createUserError; // Re-throw to be caught by outer catch
    }

    // Prepare VKYC initiation request with security questions
    const initiateVkycRequest = {
      verification_id: "vkyc_verification_" + Date.now(),
      user_template: "vkyc_user_template_v1",
      agent_template: "vkyc_agent_template_v1",
      user_reference_id: createUserResponse.data.user_reference_id,
      notification_types: [
        "sms",
        "whatsapp"
      ], 
      security_questions: [
        {
          order: 1,
          question: "What is your father's name?",
          answer: fatherName
        },
        {
          order: 2,
          question: "What is your salary?",
          answer: salary.toString()
        }
      ]
    };

    // Initiate VKYC verification process
    let response;
    try {
      response = await Cashfree.VrsInitiateVKYC(Cashfree.XApiVersion, initiateVkycRequest);
      console.log("Initiate VKYC response :", response);
    } catch (initiateVkycError) {
      console.error("VrsInitiateVKYC Error:", initiateVkycError);
      console.error("VrsInitiateVKYC Error Details:", {
        message: initiateVkycError.message,
        status: initiateVkycError.status,
        response: initiateVkycError.response?.data,
        stack: initiateVkycError.stack
      });
      throw initiateVkycError; // Re-throw to be caught by outer catch
    }

    res.json(response.data); // Return VKYC initiation response to client
  } catch (error) {
    // Handle errors and return error response
    console.error("Overall API Error:", error);
    res.status(500).json({
      error: "Something went wrong",
      details: error.message
    });
  }
});

// API endpoint to get VKYC verification status
app.post("/api/get-status", async (req, res) => {
  try {
    const { verification_id } = req.body; // Extract verification ID from request
    const response = await Cashfree.VrsVkycGetStatus(Cashfree.XApiVersion, "", verification_id); // Fetch VKYC verification status
    res.json(response.data); // Return status to client
  } catch (error) {
    // Handle errors and return error response
    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

const handleVkycUserLinkGenerated = (data) => {
  console.log("VKYC User Link Generated Event:", data);
  // TODO: Implement logic for when user verification link is generated
  // Example: Save link to database, send to user via email/SMS
};

const handleVkycUserLinkExpired = (data) => {
  console.log("VKYC User Link Expired Event:", data);
  // TODO: Implement logic for when user verification link expires
  // Example: Generate new link, send expiry notification
};

const handleVkycUserAadhaarVerified = (data) => {
  console.log("VKYC User Aadhaar Verified Event:", data);
  // TODO: Implement logic for successful Aadhaar verification
  // Example: Update user status, proceed to next verification step
};

const handleVkycUserCallScheduled = (data) => {
  console.log("VKYC User Call Scheduled Event:", data);
  // TODO: Implement logic for when verification call is scheduled
  // Example: Send calendar invite, set reminders
};

const handleVkycUserPrecheckFailed = (data) => {
  console.log("VKYC User Precheck Failed Event:", data);
  // TODO: Implement logic for failed pre-verification checks
  // Example: Notify user of issues, provide retry options
};

const handleVkycUserCallQueued = (data) => {
  console.log("VKYC User Call Queued Event:", data);
  // TODO: Implement logic for when user is queued for agent call
};

const handleVkycUserCallStarted = (data) => {
  console.log("VKYC User Call Started Event:", data);
  // TODO: Implement logic for when verification call begins
  // Example: Start call recording, notify stakeholders
};

const handleVkycUserDropoffFromCall = (data) => {
  console.log("VKYC User Dropoff From Call Event:", data);
  // TODO: Implement logic for user dropping from verification call
  // Example: Schedule retry, send follow-up communication
};

const handleVkycUserCallCompleted = (data) => {
  console.log("VKYC User Call Completed Event:", data);
  // TODO: Implement logic for completed verification call
  // Example: Update verification status, trigger next workflow
};

const handleDigilockerVerificationSuccess = (data) => {
  console.log("DigiLocker Verification Success Event:", data);
  // TODO: Implement logic for successful DigiLocker verification
  // Example: Update user profile, mark document as verified
};

const handleDigilockerVerificationConsentExpired = (data) => {
  console.log("DigiLocker Verification Consent Expired Event:", data);
  // TODO: Implement logic for when DigiLocker verification consent expires
  // Example: Notify user to provide consent again, restart verification process
};

// Webhook endpoint to receive VKYC events from Cashfree
app.post("/webhooks/vkyc", (req, res) => {
  try {
    console.log("Webhook received:", req.body);
    
    const { event_type, data } = req.body;
    
    if (!event_type) {
      return res.status(400).json({
        error: "Missing event_type in webhook payload"
      });
    }

    // Route to appropriate handler based on event type
    switch (event_type) {
    
      case "VKYC_USER_LINK_GENERATED":
        handleVkycUserLinkGenerated(data);
        break;
      
      case "VKYC_USER_LINK_EXPIRED":
        handleVkycUserLinkExpired(data);
        break;
      
      case "VKYC_USER_AADHAAR_VERIFIED":
        handleVkycUserAadhaarVerified(data);
        break;
      
      case "VKYC_USER_CALL_SCHEDULED":
        handleVkycUserCallScheduled(data);
        break;
      
      case "VKYC_USER_PRECHECK_FAILED":
        handleVkycUserPrecheckFailed(data);
        break;
      
      case "VKYC_USER_CALL_QUEUED":
        handleVkycUserCallQueued(data);
        break;
      
      case "VKYC_USER_CALL_STARTED":
        handleVkycUserCallStarted(data);
        break;
      
      case "VKYC_USER_DROPOFF_FROM_CALL":
        handleVkycUserDropoffFromCall(data);
        break;
      
      case "VKYC_USER_CALL_COMPLETED":
        handleVkycUserCallCompleted(data);
        break;
      
      case "DIGILOCKER_VERIFICATION_SUCCESS":
        handleDigilockerVerificationSuccess(data);
        break;
      
      case "DIGILOCKER_VERIFICATION_CONSENT_EXPIRED":
        handleDigilockerVerificationConsentExpired(data);
        break;
      
      default:
        console.log("Unknown event type:", event_type);
        return res.status(400).json({
          error: "Unknown event type",
          event_type: event_type
        });
    }

    // Send acknowledgment response
    res.status(200).json({
      status: "success",
      message: "Webhook processed successfully",
      event_type: event_type
    });

  } catch (error) {
    console.error("Webhook processing error:", error);
    res.status(500).json({
      error: "Webhook processing failed",
      details: error.message
    });
  }
});

// Start the server and listen on the defined port
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
