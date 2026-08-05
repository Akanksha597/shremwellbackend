const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    sendRequest,
    getIncomingRequests,
    getOutgoingRequests,
    updateRequestStatus,
    getRequestStatus,
    getConnections,
    deleteRequest,
    getRelation,
    getContactStatus,
    getReceivedRequests,
    getAllRequests,
    unMutual

} = require("../controllers/connectionRequestController");



// =====================================
// SEND CONNECTION REQUEST
// =====================================

router.post(
    "/send",
    protect,
    sendRequest
);



// =====================================
// INCOMING REQUESTS (Received by me)
// =====================================

router.get(
    "/incoming",
    protect,
    getIncomingRequests
);



// =====================================
// OUTGOING REQUESTS (Sent by me)
// =====================================

router.get(
    "/outgoing",
    protect,
    getOutgoingRequests
);



// =====================================
// ALL REQUESTS
// Sender + Receiver both
// =====================================

router.get(
    "/all",
    protect,
    getAllRequests
);



// =====================================
// CONTACT LIST WITH STATUS
// Accepted / Mutual / Pending
// =====================================

router.get(
    "/contacts",
    protect,
    getContactStatus
);



// =====================================
// SINGLE USER RELATION
// =====================================

router.get(
    "/relation/:userId",
    protect,
    getRelation
);



// =====================================
// CHECK REQUEST STATUS
// =====================================

router.get(
    "/status/:userId",
    protect,
    getRequestStatus
);



// =====================================
// ACCEPT / REJECT / HOLD
// =====================================

router.put(
    "/:id/status",
    protect,
    updateRequestStatus
);



// =====================================
// ACCEPTED CONNECTIONS
// =====================================

router.get(
    "/accepted",
    protect,
    getConnections
);



// =====================================
// RECEIVED REQUESTS
// =====================================

router.get(
    "/received",
    protect,
    getReceivedRequests
);



// =====================================
// MY REQUESTS
// =====================================

router.get(
    "/my-requests",
    protect,
    getIncomingRequests
);



// =====================================
// DELETE REQUEST
// =====================================

router.delete(
    "/:id",
    protect,
    deleteRequest
);



// =====================================
// REMOVE MUTUAL CONNECTION
// Facebook Unfriend / LinkedIn Remove Connection
// =====================================

router.put(
    "/unmutual/:userId",
    protect,
    unMutual
);



module.exports = router;