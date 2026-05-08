import  { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enums";
import { IUser } from "../../common/interfaces";
import { generateEncryption, generateHash } from "../../common/utils/security";




const userSchema = new Schema<IUser>({
    firstName:{type:String ,required:true},
    lastName:{type:String ,required:true},
    email:{type:String ,required:true,unique:true},
    password:{type:String ,required:function(this){
        return this.provider == ProviderEnum.System
    }},

    phone:{type:String},
    profilePicture:{type:String},
    profileCoverPictures:{type:[String]},

    gender:{type:Number,enum:GenderEnum,default:GenderEnum.Male},
    role:{type:Number,enum:RoleEnum,default:RoleEnum.User},
    provider:{type:Number,enum:ProviderEnum,default:ProviderEnum.System},

    friends:[{type:Types.ObjectId , ref:"User"}],

    changeCredentialTime:{type:Date},
    DOB:{type:Date},
    confirmEmail:{type:Date},

    slug:{type:String,required:true},
    
    // extra:{
    //     name: String
    // },

    deletedAt:{type:Date},
    restoredAt:{type:Date}
},{
    timestamps:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true},
    strict:true,
    strictQuery:true,
    collection:"SOCIAL_APP_USERS"
})

userSchema.virtual("username").set(function(value:string){
    const [firstName,lastName] = value.split(" ")||[]
    this.firstName = firstName as string;
    this.lastName = lastName as string;
    this.slug = value.replaceAll(/\s+/g,"-")
}).get(function(){
    return `${this.firstName} ${this.lastName}`
})


userSchema.pre("save",async function(this:HydratedDocument<IUser> & {wasNew:boolean}){
    this.wasNew = this.isNew    
    if(this.isModified("password")){
       this.password = await generateHash({plaintext:this.password})
    }
    if(this.phone && this.isModified("phone")){
        this.phone = await generateEncryption(this.phone)
    }
})

userSchema.pre(["findOne","find"],function(){
    const query = this.getQuery()
    
    if(query.paranoId === false){
       this.setQuery({...query}) 
    }else{
       this.setQuery({...query,deletedAt:{$exists:false}}) 
    }
})

userSchema.pre(["updateOne","findOneAndUpdate"],function(){ 
    const update = this.getUpdate() as HydratedDocument<IUser>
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

userSchema.pre(["deleteOne","findOneAndDelete"],function(){ 

    const query = this.getQuery()
    if(query.force === true){
       this.setQuery({...query}) 
    }else{
       this.setQuery({deletedAt:{$exists:true},...query}) 
    }
})


export const UserModel = models.User || model<IUser>("User",userSchema)




// console.log(update);
// userSchema.pre(["findOne","find"],function(){
//     console.log(this);  
//     console.log("filter",this.getFilter());  
//     console.log("query",this.getQuery()); 

// userSchema.pre("save",async function(this:HydratedDocument<IUser> & {wasNew:boolean}){
//     this.wasNew = this.isNew
//     console.log("Pre One",this); 
//     // console.log(this.modifiedPaths(),this.isModified("password")); 
//     // console.log(this.isDirectModified("extra"))
//     // console.log(this.isSelected("extra.name"));
    
//     if(this.isModified("password")){
//        this.password = await generateHash({plaintext:this.password})
//     }
//     if(this.phone && this.isModified("phone")){
//         this.phone = await generateEncryption(this.phone)
//     }
// })



// userSchema.post("save",async function(){
//     const that = this as HydratedDocument<IUser> & {wasNew:boolean}
//     console.log({post:that.wasNew});
//     if(that.wasNew){
//        await sendEmail({to:that.email,subject:"ConfirmEmail",html:'hello'})
//     }
// })

// userSchema.pre("save",function(){
//     console.log("Pre two",this);    
// })

// userSchema.post("save",function(doc,next){
//     console.log("post One",this);
//     next()    
// })
// userSchema.post("save",function(){
//     console.log("post two",this);    
// })
// userSchema.pre("validate",function(){
//     console.log("pre validate");
//     if(this.password && this.provider == ProviderEnum.Google){
//         throw new BadRequestException("Google account cannot hold password")
//     }    
// })
// userSchema.post("validate",function(){
//     console.log("post validate");  
//     if(!this.slug || this.slug.includes(" ")){
//         throw new BadRequestException("invalid slug format")
//     }  
// })

// userSchema.pre("updateOne",{document:true},function(){
//     console.log(this);
// })

// userSchema.pre("insertMany",function(docs){
//     console.log(this,docs);
// })

// userSchema.post("insertMany",function(docs,next){
//     console.log(this,docs);
//     next()
// })




// userSchema.pre("deleteOne",{document:true},async function(){
//     const userId = this._id
//     await mongoose.model("Post").deleteMany({user:userId})
// })