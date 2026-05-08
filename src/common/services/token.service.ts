import { IUser } from './../interfaces/user.interface';
import { HydratedDocument, Types } from 'mongoose';
import { RedisService, redisService } from './redis.service';
import { UserRepository } from './../../DB/repository/user.repository';
import { RoleEnum } from '../enums';
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN, SYSTEM_ACCESS_TOKEN_SECRET_KEY, SYSTEM_REFRESH_TOKEN_SECRET_KEY, USER_ACCESS_TOKEN_SECRET_KEY, USER_REFRESH_TOKEN_SECRET_KEY } from './../../config/config';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken'
import { tokenTypeEnum } from '../enums/token.enum';
import { BadRequestException, ConflictException, NotFoundException, UnAutherizedException } from '../exceptions';
import { randomUUID } from 'node:crypto';

type SignturesType = {accessSignture:string,refreshSignture:string}
export class TokenService{
    private readonly userRepository:UserRepository
    private readonly redis:RedisService
    constructor(){
       this.userRepository = new UserRepository()
       this.redis = redisService
    }
    sign = async({
        payload,
        secret = USER_ACCESS_TOKEN_SECRET_KEY,
        options
    }:{
        payload:  object,
        secret?: string,
        options?: SignOptions 
    }):Promise<string>=>{
        return jwt.sign(payload,secret,options)
    }

    verify = async({
        token,
        secret = USER_ACCESS_TOKEN_SECRET_KEY,
    }:{
        token: string,
        secret?: string,
    }):Promise<JwtPayload>=>{
        return jwt.verify(token,secret) as JwtPayload
    }

    detectSignturesLevel = async(role:RoleEnum):Promise<SignturesType>=>{
       let signatures : SignturesType 
       switch (role) {
        case RoleEnum.Admin:
          signatures={accessSignture:SYSTEM_ACCESS_TOKEN_SECRET_KEY,refreshSignture:SYSTEM_REFRESH_TOKEN_SECRET_KEY}
          break;
        default:
          signatures={accessSignture:USER_ACCESS_TOKEN_SECRET_KEY,refreshSignture:USER_REFRESH_TOKEN_SECRET_KEY}
          break;
       }
       return signatures
    }
    
    getTokenSignture = async(tokenType=tokenTypeEnum.Access,role:RoleEnum):Promise<string>=>{
      const signatures=await this.detectSignturesLevel(role) 
       let signature = undefined;
       switch (tokenType) {
        case tokenTypeEnum.Refresh:
          signature=signatures.refreshSignture
          break;
        default:
          signature=signatures.accessSignture
          break;
       }
       return signature
    }
    
    decodeToken = async({token,tokenType=tokenTypeEnum.Access}:{token:string,tokenType:tokenTypeEnum}):Promise<{
        user:HydratedDocument<IUser>,
        decodedToken:JwtPayload
    }>=>{
      const decodedToken = jwt.decode(token) as JwtPayload 
      if(!decodedToken?.aud?.length){
        throw new BadRequestException("Missing token audience")
      }
      const [tokenApproach,level] = decodedToken.aud || []
      if(tokenApproach ==undefined||level==undefined){
        throw new BadRequestException("Missing token audience")
      }
      if(tokenType!==tokenApproach  as unknown as tokenTypeEnum){
        throw new ConflictException(`unexpected token mechanism we expected ${tokenType} while have used ${tokenApproach}`)
      }
    
      if(decodedToken.jti && await this.redis.get(this.redis.revokeTokenKey({userId:decodedToken.sub as string,jti:decodedToken.jti}))){
        throw new UnAutherizedException("Invalid login session")
      }
      const secret = await this.getTokenSignture(tokenApproach as unknown as tokenTypeEnum,level as unknown as RoleEnum)
      
      const verifiyData= jwt.verify(token,secret)
      const user = await this.userRepository.findOne({
           filter:{
             _id:verifiyData.sub
           }
        }) 
        if(!user){
            throw new NotFoundException("Not Register Account")
        }
        
        if(user.changeCredentialTime && user.changeCredentialTime?.getTime()>= (decodedToken.iat as number || 0)*1000){
          throw new UnAutherizedException("Invalid Login Session")
        }
        return {user,decodedToken}
    }
    
    createLoginCredentials = async(user:HydratedDocument<IUser>,issuer:string):Promise<{access_token : string,refresh_token : string}>=>{
      const {accessSignture,refreshSignture}=await this.detectSignturesLevel(user.role)
      const jwtid = randomUUID()
      const access_token = await this.sign({
        payload:{sub:user._id,extra:250},
        secret:accessSignture,
        options:{
          issuer,
          audience:[tokenTypeEnum.Access as unknown as string,user.role as unknown as string],
          expiresIn:ACCESS_TOKEN_EXPIRES_IN, //1800
          jwtid
        }
      })  
      const refresh_token = await this.sign({
        payload:{sub:user._id,extra:250},
        secret:refreshSignture,
        options:{
          issuer,
          audience:[tokenTypeEnum.Refresh as unknown as string,user.role as unknown as string],
          expiresIn:REFRESH_TOKEN_EXPIRES_IN,  //60*60*24*365
          jwtid
        }
      }) 
    
      return {access_token,refresh_token}
    }

    createRevokeToken = async({userId,jti,ttl}:{userId:Types.ObjectId | string,jti:string,ttl:number})=>{
        await this.redis.set({
            key:this.redis.revokeTokenKey({userId,jti}),
            value:jti,
            ttl
        })
        return ;
    }
    
}