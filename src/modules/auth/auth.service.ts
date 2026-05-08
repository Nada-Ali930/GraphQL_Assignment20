import { NotificationService, notificationService } from './../../common/services/notification.service';
import { TokenService } from './../../common/services/token.service';
// import { HydratedDocument} from 'mongoose';
import { ConfirmEmailDto, LoginDto ,resendConfirmEmailDto,SignupDto} from "./auth.dto"
import { IUser } from '../../common/interfaces';
import { BadRequestException, ConflictException, NotFoundException } from '../../common/exceptions';
import {  UserRepository } from '../../DB/repository';
import { generateHash, compareHash } from "../../common/utils/security";
import { emailEvent, emailTemplete, sendEmail } from "../../common/utils/email";
import { redisService, RedisService } from "../../common/services";
import { EmailEnum, ProviderEnum } from "../../common/enums";
import { createRondomOtp } from "../../common/utils/otp";
import { LoginResponse } from './auth.entity';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { CLIENT_IDS } from '../../config/config';
// import { securityService } from "../../common/services";


class AuthenticationService{
    private readonly userRepository:UserRepository;
    private readonly redis:RedisService;
    private readonly tokenService:TokenService;
    private readonly notification:NotificationService;
    // private readonly securityService:securityService ;
    constructor(){
        this.userRepository = new UserRepository();
        this.redis = redisService;
        this.tokenService = new TokenService();
        this.notification = notificationService
        // this.securityService = new securityService();
    }
    
    private async sendEmailOtp ({email,subject,title}:{
        email:string,
        subject:EmailEnum,
        title:string
    }){
      const isBlockedTTL = await this.redis.ttl(this.redis.blockOtpKey({email,subject}))
      
      if(isBlockedTTL>0){
        throw new BadRequestException(`sorry we cannot request new otp while are blocked please try again after ${isBlockedTTL}`)
      }
      const remainingOtpTTL = await this.redis.ttl(this.redis.otpKey({email,subject}))
      if(remainingOtpTTL>0){
        throw new BadRequestException(`sorry we cannot request new otp while current otp still active please try again after ${remainingOtpTTL}`)
      }
      const maxTrial = await this.redis.get(this.redis.maxAttempsOtpKey({email,subject}))
      if(maxTrial>=3){
        await this.redis.set({
          key:this.redis.blockOtpKey({email,subject}),
          value:1,
          ttl:7*60  //block 7 minit
        })
         throw new BadRequestException(`you have reached max trial`)
      }
      const code = await createRondomOtp()
      await this.redis.set({
        key:this.redis.otpKey({email,subject}),   // `OTP::User::${email}`
        value:await generateHash({plaintext:`${code}`}),
        ttl:120
      })
      emailEvent.emit("sendEmail",async()=>{
         await sendEmail({
           to:email,
           subject,
           html:emailTemplete({code,title})
         })
         await this.redis.incr(this.redis.maxAttempsOtpKey({email,subject}))
      })
      
    }

    public async login(inputs:LoginDto,issuer:string):Promise<LoginResponse>{
       const {email,password,FCM} = inputs
       const user = await this.userRepository.findOne({
           filter:{
            email,
            provider:ProviderEnum.System,
            confirmEmail:{$exists:true}
            }
        })
        if(!user){
            throw new NotFoundException("Invalid login credentials")
        }

        if (!await compareHash({plaintext:password,ciphertext:user.password})){  
            throw new NotFoundException("Invalid login credentials")  
        } 

        if(FCM){
          await this.redis.addFCM(user._id,FCM)
          const tokens = await this.redis.getFCMs(user._id)
          if(tokens.length){
             await this.notification.sendNotifications({tokens,data:{title:"Login",body:`New Login at ${new Date()}`}})
          }
        }
        return await this.tokenService.createLoginCredentials(user,issuer)
    }

    public async signup({email,username,password,phone}:SignupDto):Promise<IUser>{    //:SignupResponse
        const checkUserExist = await this.userRepository.findOne({
            filter:{email},
            projection:"email",
            options:{lean:true}
        })
        console.log(checkUserExist);
        if(checkUserExist){
            throw new ConflictException("Email Exist")
        }
        const user = await this.userRepository.createOne({
            data:{
                email,
                username,
                password,
                phone:phone as string
                // password:await generateHash({plaintext:password}),
                // password:await this.securityService.generateHash({plaintext:password}),
                // phone:phone ? await generateEncryption(phone) :undefined
            }
        })       
        if(!user){
            throw new BadRequestException("fail")
        }
        await this.sendEmailOtp({email,subject:EmailEnum.confirmEmail,title:"Verify Email"})
        // await sendEmail({to:email,subject:"Confirm_Email",html:emailTemplete({code:457876,title:"verify account"})})
        return user.toJSON()
    }

    public async confirmEmail({email,otp}:ConfirmEmailDto) {
      const account = await this.userRepository.findOne({
        filter:{email,confirmEmail:{$exists:false},provider:ProviderEnum.System}
      })
      if(!account){
        throw new NotFoundException("Fail to find matching account")
      }
      const hashOtp = await this.redis.get(this.redis.otpKey({email,subject:EmailEnum.confirmEmail}))
      if(!hashOtp){
        throw new NotFoundException("Expired OTP")
      }
      if(!await compareHash({plaintext:otp,ciphertext:hashOtp})){
        throw new ConflictException("Invalid otp")
      }
      account.confirmEmail = new Date();
      await account.save()
      await this.redis.deletekey(await this.redis.keys(this.redis.otpKey({email})))  //prefix 
      return ;
    
    }
    
    public async resendConfirmEmail({email}:resendConfirmEmailDto){
      const account = await this.userRepository.findOne({
        filter:{email,confirmEmail:{$exists:false},provider:ProviderEnum.System}
      })
      if(!account){
        throw new NotFoundException("Fail to find matching account")
      }
    
      await this.sendEmailOtp({email,subject:EmailEnum.confirmEmail,title:"Verify Email"})
      return ;
    
    }
     
    private async verifyGoogleAccount(idToken:string):Promise<TokenPayload>{
         const client = new OAuth2Client();
          const ticket = await client.verifyIdToken({
            idToken,
            audience: CLIENT_IDS, 
          });
          const payload = ticket.getPayload();
          if(!payload?.email_verified){
            throw new BadRequestException("Invalid Id token Payload")
            
          }
         return payload
    }
    
    
    
    public async LoginWithGmail(idToken:string,issuer:string){
    
       const payload = await this.verifyGoogleAccount(idToken)
       const user = await this.userRepository.findOne({
          filter:{email:payload.email as string , provider:ProviderEnum.Google}
       })
       if(!user){
          throw new NotFoundException("Not Register Account")
       }
    
       return await this.tokenService.createLoginCredentials(user,issuer); 
    }
    
    public async signupWithGmail(idToken:string,issuer:string){
    
       const payload = await this.verifyGoogleAccount(idToken)
       console.log(payload);
       const checkUserExist = await this.userRepository.findOne({
          filter:{email:payload.email as string}
       })
       if(checkUserExist){
        if(checkUserExist.provider != ProviderEnum.Google){
          throw new ConflictException("Invalid provider")
        }
        return {status:200,credentials:await this.LoginWithGmail(idToken,issuer)};  //Login with gmail
       }
    
       const user = await this.userRepository.createOne({
        data:{
          firstName:payload.given_name as string,
          lastName:payload.family_name as string,
          email:payload.email as string,
          profilePicture:payload.picture as string,
          confirmEmail:new Date() ,
          provider:ProviderEnum.Google
        }
       })
       return {status:201,credentials:await this.tokenService.createLoginCredentials(user,issuer)};   
    }


      public  async requestForgotPasswordOtp({email}:resendConfirmEmailDto){
      const account = await this.userRepository.findOne({
        filter:{email,confirmEmail:{$exists:true},provider:ProviderEnum.System}
      })
      if(!account){
        throw new NotFoundException("Fail to find matching account")
      }
    
      await this.sendEmailOtp({email,subject:EmailEnum.ForgotPassword,title:"Reset Code"})
      return ;
    
    }
    
    public async verifyForgotPasswordOtp ({email,otp}:ConfirmEmailDto){
      
      const hashOtp = await this.redis.get(this.redis.otpKey({email,subject:EmailEnum.ForgotPassword}))
      if(!hashOtp){
         throw new NotFoundException("Expired Otp")
      }
      if(!await compareHash({plaintext:otp,ciphertext:hashOtp})){
        throw new ConflictException("Invalid otp")
      }
      return ;
    
    }
    
    public async resetForgotPasswordOtp({email,otp,password}:{email:string,otp:string,password:string}){
      
      await this.verifyForgotPasswordOtp({email,otp})
      const user = await this.userRepository.findOneAndUpdate({
        filter:{email,confirmEmail:{$exists:true},provider:ProviderEnum.System},
        update:{
          password:await generateHash({plaintext:password}),
          changeCredentialsTime:new Date()
        },
        options:{new:true}
      })
      
      if(!user){
        throw new NotFoundException("account not exist")
      }
      const tokenkeys = await this.redis.keys(this.redis.baseRevokeTokenKey(user._id)) //logout from all devices
      
      const otpKeys = await this.redis.keys(this.redis.otpKey({email,subject:EmailEnum.ForgotPassword}))
      await this.redis.deletekey([...tokenkeys,...otpKeys])
      return ;
    
    }
}
export default new AuthenticationService()





// import type { Request, Response, NextFunction } from "express";

// class AuthenticationService{
//     constructor(){
//         this.login = this.login.bind(this)
//     }
//     private name:string ="lol"
//     // public login = (data:any):string =>{
//     //     console.log({login :this});
        
//     //     return "lol"
//     // }

    // public login(data:any):string {
    //     console.log({login :this});
        
    //     return "lol"
    // }

//     // login(req:Request,res:Response,next:NextFunction):Response{
//     //     console.log(this);
//     //     return res.status(200).json({message:"Done-login"})}
// }
// export default new AuthenticationService()



// throw new Error("not implemnt yet",{cause:{statusCode:400}})
// throw new ApplicationException("not implemnt yet",400,{cause:{extra:"lol lol"}})
// throw new ForbiddenException("not implemnt yet",{cause:{extra:"lol lol"}})







// class AuthenticationService{
//     private userModel:Model<IUser>;
//     constructor(){
//         this.userModel = UserModel
//     }

//     public login(data:LoginDto):LoginResponse{
//         return data
//     }
//     public async signup(data:SignupDto):Promise<IUser>{    //:SignupResponse
//         const [result]:HydratedDocument<IUser>[] = await this.userModel.create([data]) || []        
//         if(!result){
//             throw new BadRequestException("fail")
//         }
//         return result.toJSON()
//     }
// }
// export default new AuthenticationService()



// class AuthenticationService{
//     private userRepository:DatabaseRepository<IUser>;
//     constructor(){
//         this.userRepository = new DatabaseRepository(UserModel)
//     }

//     public login(data:LoginDto):LoginResponse{
//         return data
//     }
//     public async signup(data:SignupDto):Promise<IUser>{    //:SignupResponse
//         const [user] = await this.userRepository.create({
//             data:[data]
//         })       
//         if(!user){
//             throw new BadRequestException("fail")
//         }
//         return user.toJSON()
//     }
// }
// export default new AuthenticationService()




// class AuthenticationService{
//     private userRepository:UserRepository;
//     constructor(){
//         this.userRepository = new UserRepository();
//     }

//     public login(data:LoginDto):LoginResponse{
//         return data
//     }
//     public async signup(data:SignupDto):Promise<IUser>{    //:SignupResponse
//         const user = await this.userRepository.createOne({
//             data
//         })       
//         if(!user){
//             throw new BadRequestException("fail")
//         }
//         return user.toJSON()
//     }
// }