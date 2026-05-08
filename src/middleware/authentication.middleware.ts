import { tokenTypeEnum } from './../common/enums/token.enum';
import { NextFunction, Request, Response } from "express"
import { UnAutherizedException } from "../common/exceptions";
import { TokenService } from "../common/services";


// export interface IRequest extends Request{
//     user?:HydratedDocument<IUser>,
//     decodedToken?:JwtPayload
// }
export const authentication = (tokenType:tokenTypeEnum=tokenTypeEnum.Access)=>{
    return async(req:Request,res:Response,next:NextFunction)=>{  //req:IRequest
        const tokenService = new TokenService()

        const[schema , credentials] = req.headers.authorization?.split(" ") || [] 
        if(!schema||!credentials){
            throw new UnAutherizedException("missing authentication key or Invalid approach")
        }
        switch (schema) {
            case "Basic": 
                break;
            default:  
                const {user,decodedToken} = await tokenService.decodeToken({token:credentials,tokenType})
                req.user=user
                req.decodedToken=decodedToken
                break;
        }
              
        next()   

    }
}




