import { Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../enums";

export interface IUser {
    firstName:string;
    lastName:string;
    username?:string;
    email:string;
    password:string;

    phone?:string;
    profilePicture?:string;
    profileCoverPictures?:string[];

    gender:GenderEnum;
    role:RoleEnum;
    provider:ProviderEnum;

    friends?:Types.ObjectId[] | IUser[] ;

    changeCredentialTime?:Date;
    DOB?:Date;
    confirmEmail?:Date;
    
    createdAt?:Date;
    updatedAt?:Date;
    deletedAt?:Date;
    restoredAt?:Date;
    
    slug:string;

    // extra:{
    //     name: String
    // }
}