import { IUser } from './../common/interfaces/user.interface';
import { HydratedDocument } from 'mongoose';
import { NextFunction, Request, Response } from "express"
import { RoleEnum } from "../common/enums"
import { ForbiddenException, MapGraphQLError } from "../common/exceptions"
import { GraphQLError } from 'graphql';


export const authorization = (accessRules:RoleEnum[])=>{
    return async(req:Request,res:Response,next:NextFunction)=>{
    if(!accessRules.includes(req.user.role)){
        throw new ForbiddenException("Not authorized account")
    }
    return next()
    }
}
             

export const GQLAuthorization = async(accessRules:RoleEnum[],user:HydratedDocument<IUser>):Promise<Boolean>=>{
    if(!accessRules.includes(user.role)){
        // throw new GraphQLError("Not authorized account",{extensions:{statusCode:403}})
        throw MapGraphQLError(new ForbiddenException("Not authorized account"))
    }
    return true
}
             
       
       
