import  { HydratedDocument, model, models, Schema } from "mongoose";
import { AvailabilityEnum } from "../../common/enums";
import { IPost } from "../../common/interfaces";
import { Types } from "mongoose";




const postSchema = new Schema<IPost>({

    folderId:{type:String ,required:true},
    content:{
        type:String ,
        required: function (this) {
           return !this.attachments?.length
        }
    },
    attachments:{type:[String] },
    availability:{type:Number ,enum: AvailabilityEnum ,default: AvailabilityEnum.Public},
    likes:[{type:Types.ObjectId ,ref:"User"}],
    tags:[{type:Types.ObjectId ,ref:"User"}],
    createdBy:{type:Types.ObjectId ,ref:"User",required:true},
    updatedBy:{type:Types.ObjectId ,ref:"User"},

    deletedAt:{type:Date},
    restoredAt:{type:Date},
    createdAt:{type:Date},
    updatedAt:{type:Date},
},{
    timestamps:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true},
    strict:true,
    strictQuery:true,
    collection:"SOCIAL_APP_POSTS"
})

//post._id => comment._id
postSchema.virtual("comments",{
    localField:"_id",
    foreignField:"postId",
    ref:"Comment",
    justOne:true

})

postSchema.pre(["findOne","find","countDocuments"],function(){
    const query = this.getQuery()
    
    if(query.paranoId === false){
       this.setQuery({...query}) 
    }else{
       this.setQuery({...query,deletedAt:{$exists:false}}) 
    }
})

postSchema.pre(["updateOne","findOneAndUpdate"],function(){ 
    const update = this.getUpdate() as HydratedDocument<IPost>
    if(update.deletedAt){
        this.setUpdate({...update,$unset:{restoredAt:1}})
    }
    if(update.restoredAt){
        this.setQuery({...this.getQuery(),deletedAt:{$exists:true}})
        this.setUpdate({...update,$unset:{deletedAt:1}})
    }
    
    const query = this.getQuery()
    
    if(query.paranoId === false){
       this.setQuery({...query}) 
    }else{
       this.setQuery({deletedAt:{$exists:false},...query}) 
    }
})

postSchema.pre(["deleteOne","findOneAndDelete"],function(){ 

    const query = this.getQuery()
    if(query.force === true){
       this.setQuery({...query}) 
    }else{
       this.setQuery({deletedAt:{$exists:true},...query}) 
    }
})


export const PostModel = models.Post || model<IPost>("Post",postSchema)
PostModel.syncIndexes()