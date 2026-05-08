import { reactPostParamsDto, reactPostQueryDto,updatePostBodyDto, updatePostParamsDto } from './post.dto';
import { Router ,type Request ,type Response,type NextFunction} from "express";
import { authentication,  validation } from "../../middleware";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
import { successResponse } from "../../common/response";
import * as validators from './post.validation'
import { postService } from "./post.service";
import { paginateDto, paginationValidationSchema } from "../../common/validation";
import { commentRouter } from '../comment';

const router = Router();
router.use("/:postId/comment",commentRouter)


router.get("/",
    authentication(),
    validation(paginationValidationSchema),
    async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
       const data = await postService.postList(req.query as paginateDto,req.user) 
       return successResponse({res,data}) 
    }
)
router.post("/",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments",2),
    validation(validators.createPost),
    async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
       const data = await postService.createPost({...req.body,files:req.files},req.user) 
       return successResponse({res,status:201,data}) 
    }
)
router.patch("/:postId",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments",2),
    validation(validators.updatePost),
    async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
       const data = await postService.updatePost(req.params as updatePostParamsDto,req.body as updatePostBodyDto ,req.user) 
       return successResponse({res,status:200,data}) 
    }
)
router.patch("/:postId/react",
    authentication(),
    validation(validators.reactPost),
    async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
       const data = await postService.reactPost(req.params as reactPostParamsDto,req.query as unknown as reactPostQueryDto,req.user) 
       return successResponse({res,status:200,data}) 
    }
)
export default router