import { IUser } from './../../../common/interfaces/user.interface';
import userService, { UserService } from "../user.service";
import { GQLAuthorization, GQLValidation } from "../../../middleware";
import { endpoint } from "../user.authorization";
import { profileGQL } from "../user.validation";
import { IAuthUser } from '../../../common/types/express.types';


export class UserResolver{
    private userService:UserService
    constructor(){
        this.userService = userService
        // this.welcome = this.welcome.bind(this)
    }

    profile = async(parent:unknown,args:{search?:string},{user}:IAuthUser):Promise<{message:string,data:IUser}>=>{ 
       //authentication,autherization,validation
        await GQLAuthorization(endpoint.profile,user)
        await GQLValidation<{search?:string}>(profileGQL,args)
        const data = await this.userService.profile(user)  
        return {message:`Hi`,data};
    }
}

export const userResolver  = new UserResolver()




 // const {user} = await this.tokenService.decodeToken({token:context.req.headers.autherization.split(" ")[1],tokenType:tokenTypeEnum.Access})
 // console.log(context);