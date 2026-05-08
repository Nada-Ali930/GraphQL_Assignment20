import { RedisService, redisService } from './../../common/services/redis.service';
import { HydratedDocument } from 'mongoose';
import { IUser } from '../../common/interfaces';
import { LogoutEnum, StorageApproachEnum, UploadApproachEnum} from '../../common/enums';
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from '../../config/config';
import { ConflictException, NotFoundException } from '../../common/exceptions';
import { s3Service, S3Service, TokenService } from '../../common/services';
import { UserRepository } from '../../DB/repository';

export class UserService {
    private readonly redis:RedisService
    private readonly tokenService:TokenService
    private readonly userReposatory:UserRepository
    private readonly s3:S3Service
    constructor(){
        this.redis = redisService
        this.userReposatory = new UserRepository()
        this.tokenService = new TokenService()
        this.s3 = s3Service
    }

    // async profileImage(file:Express.Multer.File,user:HydratedDocument<IUser>){
    //   const { Key } = await this.s3.uploadLargeAsset({
    //     file,
    //     path:`Users/${user._id.toString()}/Profile`,
    //     storageApproach:StorageApproachEnum.Disk
    //   })
    //   user.profilePicture = Key as string
    //   await user.save()
    //   return user.toJSON()
    // }


    async profileImage({ContentType,Originalname}:{ContentType:string,Originalname:string},user:HydratedDocument<IUser>):Promise<{user:IUser,url:string}>{
      // const oldPic = user.profilePicture
      const { url , Key } = await this.s3.createPresignedUploadLink({
        path:`Users/${user._id.toString()}/Profile`,
        ContentType,
        Originalname
      })
      // user.profilePicture = Key as string
      // await user.save()
      // if (oldPic) {
      //   await this.s3.deleteAsset({Key:oldPic})
      // }
      return { user , url }
    }


    async profileCoverImages(files:Express.Multer.File[],user:HydratedDocument<IUser>){
      const oldUrls = user.profileCoverPictures
      const urls = await this.s3.uploadAssets({
        files,
        path:`Users/${user._id.toString()}/Profile/Cover`,
        storageApproach:StorageApproachEnum.Disk,
        uploadApproach:UploadApproachEnum.Large
      })
      user.profileCoverPictures = urls
      await user.save()
      if(oldUrls?.length){
         await this.s3.deleteAssets({
          Keys:oldUrls.map(ele=>{return {Key:ele}})
         })
      }
      return user.toJSON()
    }


    async profile(user:HydratedDocument<IUser>):Promise<IUser>{
        // return user.toJSON()
        await user.populate([{path:"friends"}])
        // const data = await this.userReposatory.findOne({options:{populate:{"path":"friends"}}}) as HydratedDocument<IUser>
        return user.toJSON()
    }

    async logout ({flag}:{flag:LogoutEnum},user:HydratedDocument<IUser>,{jti,iat,sub}:{jti:string,iat:number,sub:string}):Promise<number>{
       let status = 200
       switch (flag) {
          case LogoutEnum.All:
            user.changeCredentialTime = new Date()
            await user.save()
            await this.redis.deletekey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)))
            break;    
          default:
            await this.tokenService.createRevokeToken({
              userId:sub,
              jti,
              ttl:iat+REFRESH_TOKEN_EXPIRES_IN
            })
            status = 201
            break;
        }
    
        return status
    }


    async rotateToken(user:HydratedDocument<IUser>,{jti,iat,sub}:{jti:string,iat:number,sub:string},issuer:string){
      if((iat+ACCESS_TOKEN_EXPIRES_IN)*1000>=Date.now()+(30000)){  //5*60*1000 after five seconds
        throw new ConflictException("Current access Token Still valid")
      }
      await this.tokenService.createRevokeToken({
        userId:sub,
        jti,
        ttl:iat+REFRESH_TOKEN_EXPIRES_IN
      })
      return this.tokenService.createLoginCredentials(user,issuer)
    }

    async deleteProfile(user:HydratedDocument<IUser>){
      const account = await this.userReposatory.deleteOne({filter:{_id:user._id,force:true}})
      if (!account.deletedCount) {
        throw new NotFoundException("Invalid account")
      }
      await this.s3.deleteFolderByPrefix({prefix:`Users/${user._id.toString()}`})
      return account
    }
     

}

export default new UserService()



// async profile(user?:HydratedDocument<IUser>):Promise<IUser>{
//         let authUser = user as HydratedDocument<IUser>
//         return authUser?.toJSON()
//     }



    // async profileImage(file:Express.Multer.File,user:HydratedDocument<IUser>){
    //   user.profilePicture = await this.s3.uploadAsset({
    //     file,
    //     path:`Users/${user._id.toString()}/Profile`,
    //     storageApproach:StorageApproachEnum.Disk
    //   })
    //   await user.save()
    //   return user.toJSON()
    // }