import {Router,type Router as RouterType,type Request, type NextFunction,type Response} from "express"
import authService from "./auth.service"
import { successResponse } from "../../common/response"
import * as validators from './auth.validation'
import { validation } from "../../middleware"
import { LoginResponse } from "./auth.entity"
const router:RouterType = Router()

router.post(
  "/login",
  validation(validators.loginSchema),
  async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{
  
  const data = await authService.login(req.body,`${req.protocol}://${req.host}`)
  return successResponse<LoginResponse>({res,data})
})

router.post(
  "/signup",
  validation(validators.signupSchema)
  ,async(req:Request,res:Response,next:NextFunction):Promise<Response>=>{

  const data = await authService.signup(req.body)  
  return successResponse<any>({res,status:201,data})  //<SignupResponse>
})


router.patch("/confirm-email", validation(validators.ConfirmEmailSchema),async (req, res, next) => {
    await authService.confirmEmail(req.body)
    return successResponse({ res });
  
});

router.patch("/resend-confirm-email", validation(validators.resendConfirmEmailSchema),async (req, res, next) => {
    await authService.resendConfirmEmail(req.body)
    return successResponse({ res });
  
});


router.post("/request-forget-password-code", validation(validators.resendConfirmEmailSchema),async (req, res, next) => {
    await authService.requestForgotPasswordOtp(req.body)
    return successResponse({ res });
  
});

router.patch("/verify-forget-password-code", validation(validators.ConfirmEmailSchema),async (req, res, next) => {
    await authService.verifyForgotPasswordOtp(req.body)
    return successResponse({ res });
  
});

router.patch("/reset-forget-password-code", validation(validators.resetForgotPasswordSchema),async (req, res, next) => {
    await authService.resetForgotPasswordOtp(req.body)
    return successResponse({ res });
  
});

router.post("/signup/gmail", async (req, res, next) => {
  const { status, credentials } = await authService.signupWithGmail(
    req.body.idToken,
    `${req.protocol}//${req.host}`,
  );
  return successResponse({ res, status, data: { ...credentials } });
});
export default router





// router.post("/signup",(req:Request,res:Response,next:NextFunction):Response=>{
//   try {
//     const data = signupSchema.body.parse(req.body)
//   } catch (error) {
//     throw new BadRequestException("Validation error",{error:JSON.parse(error as string)})
//   }
//   const data = authService.signup(req.body)
//   return successResponse<any>({res,status:201,data})
// })


//Promise<Response>


// router.post("/login",(req:Request,res:Response,next:NextFunction):Response=>{
//   const validationResult =  validators.loginSchema.body.safeParse(req.body)
//     if(!validationResult.success){
//       throw new BadRequestException("Validation error",{error:JSON.parse(validationResult.error as unknown as string)})
//     }
//   const data = authService.login(req.body)
//   return successResponse<LoginResponse>({res,data})
// })

// router.post("/signup",(req:Request,res:Response,next:NextFunction):Response=>{

//     const validationResult =  validators.signupSchema.body.safeParse(req.body)
//     if(!validationResult.success){
//       throw new BadRequestException("Validation error",{error:JSON.parse(validationResult.error as unknown as string)})
//     }
    

//   const data = authService.signup(req.body)
//   return successResponse<SignupResponse>({res,status:201,data})
// })