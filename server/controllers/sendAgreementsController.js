const { checkToken } = require('./jwtController');
const {
    createSendAgreementsEnvelope
} = require('../docusign/envelopes/sendAgreements');
const {
  getSenderViewURL,
  sendEnvelope
} = require('../docusign/envelope');

// Set constants
const signerClientId = '1000'; // The id of the signer within this application.

const dsReturnUrl = process.env.REDIRECT_URI + '/index';

const createController = async (req, res, next) => {
  // Check the access token, which will also update the token
  // if it is expired
  await checkToken(req);

  // Construct arguments
  const { body } = req;

  console.log(body);
  

  const envelopeArgs = {
    signerEmail: body.signerEmail,
    signerName: body.signerName,
    status: 'created',
    docs: body.docs,

    // Embedded signing arguments
    signerClientId: signerClientId,
    dsReturnUrl: dsReturnUrl,
  };
  const args = {
    accessToken: req.session.accessToken,
    basePath: req.session.basePath,
    accountId: req.session.accountId,
    envelopeArgs: envelopeArgs,
  };

  let results = null;

  // Send the envelope to signer
  try {
    // Step 1 end

    // Step 2 start
    // Get the envelope definition for the envelope
    const envelopeDef = createSendAgreementsEnvelope(args.envelopeArgs);
    // Step 2 end

    // Step 3 start
    // Send the envelope and get the envelope ID
    const envelopeId = await sendEnvelope(envelopeDef, args);
    // Step 3 end

    // Step 4 start
    // Get recipient view URL for embedded sending
    const viewUrl = await getSenderViewURL(envelopeId, args);

    // Set results
    results = { envelopeId: envelopeId, redirectUrl: viewUrl };
  } catch (error) {
    console.log('Error sending the envelope.');
    next(error);
  }

  if (results) {
    // Save envelope ID and signer name for later use
    req.session.envelopeId = results.envelopeId;
    req.session.signerName = body.signerName;

    // Send back redirect URL for embedded sending
    res.status(200).send(results.redirectUrl);
    // Step 4 end
  }
};

// server/controllers/sendAgreementsController.js
const docusign = require('docusign-esign');

const sendAgreement = async (req, res) => {
  try {
    // 1. Validate Session
    if (!req.session.accessToken || !req.session.accountId) {
      return res.status(401).send('User is not logged in. Please login first.');
    }

    const args = {
      accessToken: req.session.accessToken,
      basePath: req.session.basePath,
      accountId: req.session.accountId,
      status: 'created', // 'sent' = send immediately, 'created' = save as draft
      
      // We will pull these from your .env file
      signerEmail: process.env.DS_SIGNER_EMAIL, 
      signerName: process.env.DS_SIGNER_NAME
    };

    // 2. Create the API Client
    const dsApi = new docusign.ApiClient();
    dsApi.setBasePath(args.basePath);
    dsApi.addDefaultHeader('Authorization', 'Bearer ' + args.accessToken);
    const envelopesApi = new docusign.EnvelopesApi(dsApi);

    // 3. Create the Envelope Definition
    const envelopeDefinition = makeEnvelope(args);

    // 4. Call DocuSign API
    const results = await envelopesApi.createEnvelope(args.accountId, {
      envelopeDefinition: envelopeDefinition,
    });

    console.log(`Envelope was created. EnvelopeId ${results.envelopeId}`);
    
    // 5. Send result to client
    res.status(200).json({ 
        msg: "Agreement sent successfully!", 
        envelopeId: results.envelopeId 
    });

  } catch (error) {
    console.log('Error sending envelope:', error);
    res.status(500).send(error.message || "Error sending agreement");
  }
};

/**
 * Helper function to create the envelope JSON structure
 */
function makeEnvelope(args) {
  // Create a simple HTML document
  const doc1 = new docusign.Document();
  const doc1b64 = Buffer.from(
    `<html>
       <body>
         <h1>Hello World!</h1>
         <p>Please sign this document sent from the Node.js Sample App.</p>
       </body>
     </html>`
  ).toString('base64');

  doc1.documentBase64 = doc1b64;
  doc1.name = 'Order confirmation'; // can be different from actual file name
  doc1.fileExtension = 'html';
  doc1.documentId = '1';

  // Create the signer recipient
  const signer1 = docusign.Signer.constructFromObject({
    email: args.signerEmail,
    name: args.signerName,
    recipientId: '1',
    routingOrder: '1',
  });

  // Create a SignHere tab (signing field)
  const signHere1 = docusign.SignHere.constructFromObject({
    anchorString: 'Please sign this document',
    anchorYOffset: '20',
    anchorUnits: 'pixels',
    anchorXOffset: '0',
  });

  // Add the tab to the signer
  const signer1Tabs = docusign.Tabs.constructFromObject({
    signHereTabs: [signHere1],
  });
  signer1.tabs = signer1Tabs;

  // Add the recipients to the envelope object
  const recipients = docusign.Recipients.constructFromObject({
    signers: [signer1],
  });

  // Create the final EnvelopeDefinition
  return docusign.EnvelopeDefinition.constructFromObject({
    emailSubject: 'Please sign this document sent from the Node.js SDK',
    documents: [doc1],
    recipients: recipients,
    status: args.status,
  });
}

module.exports = { sendAgreement };

module.exports = {
  createController,sendAgreement
};
