import { postService, PostService } from "../post.service"
import { GQLValidation } from "../../../middleware"
import { paginateDto, paginationValidationSchema } from "../../../common/validation"
import { IAuthUser } from "../../../common/types/express.types"
import { reactOnPostGQL } from "../post.validation"
import { reactOnPostArgsDto } from "../post.dto"

export class PostResolver {
    private postService:PostService
    constructor(){
        this.postService = postService
    }

    postList =  async(parent:unknown,args:paginateDto,{user}:IAuthUser)=>{
        await GQLValidation<paginateDto>(paginationValidationSchema.query,args)        
        
        const data = await this.postService.postList(args,user)
        return {message:"Done",data}
    }

    reactOnPost =  async(parent:unknown,{postId,react}:reactOnPostArgsDto,{user}:IAuthUser)=>{
        await GQLValidation<reactOnPostArgsDto>(reactOnPostGQL,{postId,react})        
        
        const data = await this.postService.reactPost({postId},{react},user)
        return {message:"Done",data}
    }
}

export const postResolver = new PostResolver()


// const {user} = await this.tokenService.decodeToken({token:context.req.headers.autherization.split(" ")[1],tokenType:tokenTypeEnum.Access})