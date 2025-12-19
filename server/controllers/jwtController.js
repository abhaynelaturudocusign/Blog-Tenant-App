// JWT flow:
// 1. Create consent URI and obtain user consent.
// 2. Construct JWT using the IK and User ID, scope, RSA public and private key.
// 3. Send POST containing the JWT to DS_AUTH_SERVER to get access token.
// 4. Using the access token, send a POST to get the user's base URI (account_id + base_uri).
// 5. Now you can use the access token and base URI to make API calls.
// When the access token expires, create a new JWT and request a new access token.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const fs = require('fs'); // Used to parse RSA key
const dayjs = require('dayjs'); // Used to set and determine a token's expiration date

// Constants
const rsaKey = fs.readFileSync(path.resolve(__dirname, '../../private.key'));
const jwtLifeSec = 60 * 60; // Request lifetime of JWT token is 60 minutes
const scopes = 'signature';

// For production environment, change "DEMO" to "PRODUCTION"
const basePath = null; // https://demo.docusign.net/restapi
const oAuthBasePath = null; // account-d.docusign.com

/**
 * Creates and sends a JWT token using the integration key, user ID, scopes and RSA key.
 * Then stores the returned access token and expiration date.
 */
const getToken = async (req) => {
  
};

/**
 * Checks to see that the current access token is still valid, and if not,
 * updates the token.
 * Must be called before every Docusign API call.
 */
const checkToken = async (req) => {
  
};

/**
 * Gets the account ID, account name, and base path of the user using the access token.
 */
const getUserInfo = async (req) => {
  
};

/**
 * First checks if there is already a valid access token, updates it if it's expired,
 * then gets some user info. If the user has never provided consent, then they are
 * redirected to a login screen.
 */
const docusign = require('docusign-esign');
//const fs = require('fs');
//const path = require('path');

const login = async (req, res, next) => {
  try {
    const dsApi = new docusign.ApiClient();
    // Set the Auth Server (account-d.docusign.com for Sandbox)
    dsApi.setOAuthBasePath(process.env.DS_AUTH_SERVER); 

    // Read the private key file
    // We go up two folders (../../) because this file is in /server/controllers
    const rsaKey = fs.readFileSync(path.resolve(__dirname, '../../private.key'));

    const jwtLifeSec = 10 * 60; // Token valid for 10 minutes
    const scopes = 'signature impersonation';

    // 1. Request the JWT Token
    const results = await dsApi.requestJWTUserToken(
      process.env.DS_CLIENT_ID,
      process.env.DS_IMPERSONATED_USER_GUID,
      scopes,
      rsaKey,
      jwtLifeSec
    );

    const accessToken = results.body.access_token;

    // 2. Get User Info to find their Account ID
    const userInfo = await dsApi.getUserInfo(accessToken);
    // Find the account the user wants to use (or default to the first one)
    const accountInfo = userInfo.accounts.find(account => 
        account.accountId === process.env.DS_TARGET_ACCOUNT_ID) || userInfo.accounts[0];

    // 3. Save session data so the user stays logged in
    req.session.accessToken = accessToken;
    req.session.accountId = accountInfo.accountId;
    req.session.basePath = accountInfo.baseUri + "/restapi";
    
    console.log("Login successful. Token received.");
    
    // Send success status to the client
    res.status(200).send("Login successful");

  } catch (error) {
     // 4. Handle "Consent Required" error
     // If DocuSign returns this error, we must tell the Client to redirect the user
     if (error.response && error.response.body && error.response.body.error === 'consent_required') {
        console.log("Consent required. Redirecting client.");
        
        const consentScopes = 'signature%20impersonation';
        const redirectUri = 'http://localhost:3000'; 
        
        // Construct the Consent URL
        const consentUrl = `https://${process.env.DS_AUTH_SERVER}/oauth/auth?response_type=code&scope=${consentScopes}&client_id=${process.env.DS_CLIENT_ID}&redirect_uri=${redirectUri}`;
        
        // Send special status 210 to Client (as seen in your Login.js)
        res.status(210).send(consentUrl);
     } else {
        // Log other errors (like invalid key, wrong user ID, etc.)
        console.log("Login Error:", error);
        next(error);
     }
  }
};

/**
 * Logs the user out by destroying the session.
 */
const logout = (req, res) => {
  req.session = null;
  console.log('Successfully logged out!');
  res.status(200).send('Success: you have logged out');
};

/**
 * Sends back "true" if the user is logged in, false otherwise.
 */
const isLoggedIn = (req, res) => {
  let isLoggedIn;
  if (req.session.isLoggedIn === undefined) {
    isLoggedIn = false;
  } else {
    isLoggedIn = req.session.isLoggedIn;
  }

  res.status(200).send(isLoggedIn);
};

module.exports = {
  checkToken,
  login,
  logout,
  isLoggedIn,
};
