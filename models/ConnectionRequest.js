const mongoose = require("mongoose");


const connectionRequestSchema = new mongoose.Schema(
{
    sender:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    receiver:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },


    pairKey:{
        type:String,
        unique:true,
        required:true
    },


    message:{
        type:String,
        default:""
    },


    status:{
        type:String,
        enum:[
            "Pending",
            "Accepted",
            "Rejected",
            "Hold"
        ],
        default:"Pending"
    },


    mutual:{
        type:Boolean,
        default:false
    }


},
{
 timestamps:true
});



// create unique pair
connectionRequestSchema.pre(
"validate",
function(next){

const ids=[
this.sender.toString(),
this.receiver.toString()
].sort();


this.pairKey =
`${ids[0]}_${ids[1]}`;


next();

});


module.exports =
mongoose.model(
"ConnectionRequest",
connectionRequestSchema
);