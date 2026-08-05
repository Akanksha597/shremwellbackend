const ConnectionRequest = require("../models/ConnectionRequest");
const User = require("../models/User");
const UserContact = require("../models/ContactModel");

// =====================================
// Send Request
// =====================================
// =====================================
// Send Request
// =====================================

exports.sendRequest = async(req,res)=>{

try{

const sender = req.user.id;

const {
receiver,
message
}=req.body;



if(String(sender) === String(receiver)){

return res.status(400).json({

success:false,
message:"Cannot send request yourself"

});

}



// Find existing relation

let request = await ConnectionRequest.findOne({

$or:[

{
sender,
receiver
},

{
sender:receiver,
receiver:sender
}

]

});




// =====================================
// EXISTING RELATION
// =====================================

if(request){



// Already Mutual

if(request.mutual === true){

return res.status(400).json({

success:false,
message:"Already connected"

});

}




// Pending

if (request.status === "Pending") {

    // Same sender clicked again
    if (String(request.sender) === String(sender)) {
        return res.status(400).json({
            success: false,
            message: "Request already pending"
        });
    }

    // Receiver clicked Send Request
    if (String(request.receiver) === String(sender)) {

        request.status = "Accepted"; // or "Mutual" if that's your flow
        await request.save();

        return res.json({
            success: true,
            message: "Request accepted",
            data: request
        });
    }
}




// =====================================
// SECOND PERSON SEND REQUEST
// =====================================
if(
request.status==="Accepted" &&
request.mutual===false
){

const oldSender = String(request.sender);
const oldReceiver = String(request.receiver);


// opposite user sends request
if(
(
oldSender === String(receiver) &&
oldReceiver === String(sender)
)
){

request.mutual = true;

await request.save();


return res.json({

success:true,

message:"Mutual connection created",

data:request

});

}


return res.status(400).json({

success:false,

message:"You already accepted this connection"

});


}



// Rejected / Hold

if(
request.status==="Rejected" ||
request.status==="Hold"
){


request.sender=sender;

request.receiver=receiver;

request.status="Pending";

request.mutual=false;

request.message=message || "";

await request.save();


return res.json({

success:true,

message:"Request sent",

data:request

});


}


}




// =====================================
// CREATE NEW REQUEST
// =====================================


const newRequest =
await ConnectionRequest.create({

sender,

receiver,

message:message || "",

status:"Pending",

mutual:false

});



return res.status(201).json({

success:true,

message:"Request sent",

data:newRequest

});



}
catch(error){

return res.status(500).json({

success:false,

message:error.message

});

}


};





// =================================
// ACCEPT / REJECT / HOLD
// =================================

exports.updateRequestStatus = async (req,res)=>{

try{

const {status}=req.body;


const request =
await ConnectionRequest.findById(req.params.id);


if(!request){

return res.status(404).json({

success:false,
message:"Request not found"

});

}


// BOTH sender and receiver can update

const isSender =
String(request.sender) === String(req.user.id);


const isReceiver =
String(request.receiver) === String(req.user.id);



if(!isSender && !isReceiver){

return res.status(403).json({

success:false,
message:"Unauthorized action"

});

}



// update status

request.status = status;



if(status==="Accepted"){

request.mutual=false;

}



if(
status==="Rejected" ||
status==="Hold"
){

request.mutual=false;

}



await request.save();



return res.json({

success:true,

message:`Request ${status}`,

data:request

});


}
catch(error){

return res.status(500).json({

success:false,

message:error.message

});

}


};
// =====================================
// Incoming Requests
// =====================================

exports.getIncomingRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      receiver: req.user.id,
    })
      .populate(
        "sender",
        "name phone email companyName companyCode employeeCode hierarchicalLevel relationType"
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// Outgoing Requests
// =====================================

exports.getOutgoingRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      sender: req.user.id,
    })
      .populate(
        "receiver",
        "name phone email companyName companyCode employeeCode hierarchicalLevel relationType"
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// =====================================
// Relation
// =====================================

exports.getRelation = async (req, res) => {
  try {
    const me = req.user.id;
    const other = req.params.userId;

    const request = await ConnectionRequest.findOne({
      $or: [
        { sender: me, receiver: other },
        { sender: other, receiver: me },
      ],
    });

    if (!request) {
      return res.json({
        success: true,
        relation: "Not Sent",
      });
    }

    let relation = request.mutual
      ? "Mutual"
      : request.status;

    if (
      !request.mutual &&
      request.status === "Pending" &&
      request.receiver.toString() === me
    ) {
      relation = "Received";
    }

    res.json({
      success: true,
      relation,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// Request Status
// =====================================

exports.getRequestStatus = async (req, res) => {
  try {
    const currentUser = req.user.id;
    const otherUser = req.params.userId;

    const request = await ConnectionRequest.findOne({
      $or: [
        {
          sender: currentUser,
          receiver: otherUser,
        },
        {
          sender: otherUser,
          receiver: currentUser,
        },
      ],
    });

    if (!request) {
      return res.json({
        success: true,
        status: "Not Sent",
      });
    }

    res.json({
      success: true,
      status: request.mutual ? "Mutual" : request.status,
      sender: request.sender,
      receiver: request.receiver,
      mutual: request.mutual,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================
// Connected Users
// =====================================

exports.getConnections = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      status: "Accepted",
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id },
      ],
    })
      .populate(
        "sender receiver",
        "name phone email companyName employeeCode hierarchicalLevel relationType"
      );

    const connections = requests.map((item) => {
      return item.sender._id.toString() === req.user.id
        ? item.receiver
        : item.sender;
    });

    res.json({
      success: true,
      count: connections.length,
      data: connections,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// Delete Request
// =====================================

exports.deleteRequest = async (req, res) => {
  try {
    const request = await ConnectionRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found.",
      });
    }

    if (
      request.sender.toString() !== req.user.id &&
      request.receiver.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    await request.deleteOne();

    res.json({
      success: true,
      message: "Request deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// Contact Status
// =====================================

exports.getContactStatus =
async(req,res)=>{


try{


const requests =
await ConnectionRequest.find({

$or:[
{
sender:req.user.id
},
{
receiver:req.user.id
}
]

})
.populate(
"sender receiver",
"name phone email companyName employeeCode"
);



const result =
requests.map(item=>{


let otherUser;


if(
item.sender._id.toString()
===req.user.id
)
{
otherUser=item.receiver;
}
else
{
otherUser=item.sender;
}



return {


contact:otherUser,


status:
item.mutual
?
"Mutual"
:
item.status,


mutual:item.mutual,


requestId:item._id,


sender:item.sender._id,


receiver:item.receiver._id


};


});



res.json({

success:true,

data:result

});


}
catch(error)
{

res.status(500).json({

success:false,
message:error.message

});

}

};


exports.getRequestStatus =
async(req,res)=>{


try{


const request =
await ConnectionRequest.findOne({

$or:[

{
sender:req.user.id,
receiver:req.params.userId
},

{
sender:req.params.userId,
receiver:req.user.id
}

]

});



if(!request)
{

return res.json({

success:true,
status:"Not Sent"

});

}




res.json({

success:true,


status:
request.mutual
?
"Mutual"
:
request.status,


mutual:request.mutual,


sender:request.sender,


receiver:request.receiver


});


}
catch(error)
{

res.status(500).json({

success:false,
message:error.message

});

}

};

exports.unMutual = async(req,res)=>{

try{

const currentUser = req.user.id;
const otherUser = req.params.userId;


// find connection

const request = await ConnectionRequest.findOne({

$or:[

{
sender:currentUser,
receiver:otherUser
},

{
sender:otherUser,
receiver:currentUser
}

]

});


if(!request){

return res.status(404).json({

success:false,
message:"Connection not found"

});

}



// SIMPLE REMOVE CONNECTION

await ConnectionRequest.findByIdAndDelete(
request._id
);



return res.json({

success:true,

message:"Connection removed successfully"

});


}
catch(error){

return res.status(500).json({

success:false,

message:error.message

});

}


};

// =====================================
// Received Requests
// =====================================

exports.getReceivedRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      receiver: req.user.id,
    })
      .populate(
        "sender",
        "name phone email companyName employeeCode"
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// All Requests
// =====================================

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id },
      ],
    })
      .populate(
        "sender",
        "name phone email companyName companyCode employeeCode hierarchicalLevel relationType"
      )
      .populate(
        "receiver",
        "name phone email companyName companyCode employeeCode hierarchicalLevel relationType"
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};