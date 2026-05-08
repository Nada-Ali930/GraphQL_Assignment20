import { Router ,type Request ,type Response,type NextFunction} from "express";
import { authentication, validation } from "../../middleware";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
import { successResponse } from "../../common/response";
import * as validators from './comment.validation'
import { commentService } from "./comment.service";
import { createCommentBodyDto, createCommentParamsDto, createReplayOnCommentParamsDto } from "./comment.dto";
import { IComment } from "../../common/interfaces";


const router = Router({mergeParams:true});

router.post("/",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments",2),
    validation(validators.createComment),
    async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
       const data = await commentService.createComment(req.params as createCommentParamsDto,{...req.body,files:req.files} as createCommentBodyDto,req.user) 
       return successResponse<IComment>({res,status:201,data}) 
    }
)
router.post("/:commentId/replay",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments",2),
    validation(validators.replayOnComment),
    async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
       const data = await commentService.replayOnComment(req.params as createReplayOnCommentParamsDto,{...req.body,files:req.files} as createCommentBodyDto,req.user) 
       return successResponse<IComment>({res,status:201,data}) 
    }
)

export default router