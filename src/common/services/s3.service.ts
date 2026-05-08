import { AWS_EXPIRES_IN, APPLICATION_NAME } from './../../config/config';
import { StorageApproachEnum, UploadApproachEnum } from './../enums/multer.enum';
import { CompleteMultipartUploadCommandOutput, DeleteObjectCommand, DeleteObjectCommandOutput, DeleteObjectsCommand, DeleteObjectsCommandOutput, GetObjectCommand, GetObjectCommandOutput, ListObjectsV2Command, ListObjectsV2CommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import {  AWS_ACCESS_KEY_ID, AWS_BUCKET_NAME, AWS_REGION, AWS_SECRET_ACCESS_KEY_ID } from "../../config/config";
import { randomUUID } from "node:crypto";
import { BadRequestException } from "../exceptions";
import { createReadStream } from 'node:fs';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export class S3Service {
    private client:S3Client;
    //build connection
    constructor(){
        this.client = new S3Client({   //configration
           region:AWS_REGION,
           credentials:{
            accessKeyId:AWS_ACCESS_KEY_ID,
            secretAccessKey:AWS_SECRET_ACCESS_KEY_ID
           }
        })
    }
    //upload file

    async uploadAsset({
        storageApproach = StorageApproachEnum.Memory,
        Bucket = AWS_BUCKET_NAME,
        path = "general",   //custom directory
        file,
        ACL = ObjectCannedACL.private,  //access control list
        ContentType
    }:{
        storageApproach?:StorageApproachEnum,
        Bucket?:string,
        path?:string,
        file:Express.Multer.File,
        ACL?:ObjectCannedACL,
        ContentType?:string | undefined 
    }):Promise<string>{
        const command = new PutObjectCommand({
            Bucket,
            Key:`${APPLICATION_NAME}/${path}/${randomUUID()}__${file.originalname}`,  //مكان التخزين على الجهاز   
            ACL,
            Body:storageApproach === StorageApproachEnum.Memory ? file.buffer : createReadStream(file.path),             //Memory
            ContentType:file.mimetype || ContentType
        })
         //Run command
         if(!command.input?.Key){  //return image relative path on s3
            throw new BadRequestException("Fail to Upload this asset")
         }
        //console.log(command);
         
        await this.client.send(command)

        return command.input?.Key
    }

    async uploadLargeAsset({
        storageApproach = StorageApproachEnum.Disk,
        Bucket = AWS_BUCKET_NAME,
        path = "general",   //custom directory
        file,
        ACL = ObjectCannedACL.private,  //access control list
        ContentType,
        partSize = 5 //5 mega
    }:{
        storageApproach?:StorageApproachEnum,
        Bucket?:string,
        path?:string,
        file:Express.Multer.File,
        ACL?:ObjectCannedACL,
        ContentType?:string | undefined,
        partSize?:number
    }):Promise<CompleteMultipartUploadCommandOutput>{
       const uploadFile = new Upload({
        client:this.client,
        params:{
            Bucket,
            Key:`${APPLICATION_NAME}/${path}/${randomUUID()}__${file.originalname}`,  //مكان التخزين على الجهاز   
            ACL,
            Body:storageApproach === StorageApproachEnum.Memory ? file.buffer : createReadStream(file.path),             //Memory
            ContentType:file.mimetype || ContentType
        },
        partSize:partSize*1024*1024  
       })

       uploadFile.on("httpUploadProgress",(progress)=>{
          console.log(progress);
          console.log(`File Upload is ${(progress.loaded as number)/(progress.total as number) * 100}`);
          
       })
       return await uploadFile.done()
    }
    
    async uploadAssets({
        storageApproach = StorageApproachEnum.Memory,
        uploadApproach = UploadApproachEnum.Small,
        Bucket = AWS_BUCKET_NAME,
        path = "general",   //custom directory
        files,
        ACL = ObjectCannedACL.private,  //access control list
        ContentType
    }:{
        storageApproach?:StorageApproachEnum,
        uploadApproach?:UploadApproachEnum,
        Bucket?:string,
        path?:string,
        files:Express.Multer.File[],
        ACL?:ObjectCannedACL,
        ContentType?:string
    }):Promise<string[]> {
    
        // for (const file of files) {   //for of => blocking
        //     await this.uploadAsset({
        //        storageApproach,
        //        Bucket ,
        //        path ,   
        //        file,
        //        ACL ,  
        //        ContentType
        //     })
        // }

        let urls:string[] = []
        if (uploadApproach === UploadApproachEnum.Large) {
          const data = await Promise.all(
             files.map((file)=>{
                return  this.uploadLargeAsset({
                   storageApproach,
                   Bucket ,
                   path ,   
                   file,
                   ACL ,  
                   ContentType
                })
            })
         )
        urls = data.map(ele=>ele.Key as string)
        }else{
           urls = await Promise.all(
            files.map((file)=>{
                return  this.uploadAsset({
                   storageApproach,
                   Bucket ,
                   path ,   
                   file,
                   ACL ,  
                   ContentType
                })
            })
           )
        }


        return urls
    }

    async createPresignedUploadLink({
        Bucket = AWS_BUCKET_NAME,
        path = "general",
        expiresIn = AWS_EXPIRES_IN, 
        ContentType,
        Originalname
    }:{
        Bucket?:string,
        path?:string,
        expiresIn?:number,
        ContentType:string,
        Originalname:string
    }):Promise<{url:string,Key:string}>{
        const command = new PutObjectCommand({
            Bucket,
            Key:`${APPLICATION_NAME}/${path}/${randomUUID()}__${Originalname}`,  
            ContentType
        })
        
        const url = await getSignedUrl(this.client,command,{expiresIn})
        if(!command.input?.Key){  //return image relative path on s3
            throw new BadRequestException("Fail to Upload this asset")
         }
        return {url,Key:command.input.Key}
    }

    async createPresignedFetchLink({
        Bucket = AWS_BUCKET_NAME,
        Key,
        expiresIn = AWS_EXPIRES_IN,
        fileName,
        download
    }:{
        Bucket?:string,
        Key:string,
        expiresIn?:number,
        fileName?:string,
        download?:string
    }):Promise<string>{
        const command = new GetObjectCommand({
            Bucket,
            Key,
            ResponseContentDisposition:download==="true" ?`attachment;filename="${fileName || Key.split("/").pop()}"`:undefined
        })
        
        const url = await getSignedUrl(this.client,command,{expiresIn})
        return url
    }

    async getAsset({
        Bucket = AWS_BUCKET_NAME,
        Key
    }:{
        Bucket?:string,
        Key:string
    }):Promise<GetObjectCommandOutput>{
        const command = new GetObjectCommand({
            Bucket,
            Key 
        })
         
        return await this.client.send(command)

        
    }
    //DELETE

    async deleteAsset({
        Bucket = AWS_BUCKET_NAME,
        Key
    }:{
        Bucket?:string,
        Key:string
    }):Promise<DeleteObjectCommandOutput>{
        const command = new DeleteObjectCommand({
            Bucket,
            Key 
        })
             
        return await this.client.send(command)
    }

    async deleteAssets({
        Bucket = AWS_BUCKET_NAME,
        Keys
    }:{
        Bucket?:string,
        Keys:{Key:string}[]
    }):Promise<DeleteObjectsCommandOutput>{
        const command = new DeleteObjectsCommand({
            Bucket,
            Delete:{
                Objects:Keys,
                Quiet:false   //extra information  default:true
            }
        })

        return await this.client.send(command)
    }

    async listFolderDir({
        Bucket = AWS_BUCKET_NAME,
        prefix   //مسار الفايل
    }:{
        Bucket?:string,
        prefix:string
    }):Promise<ListObjectsV2CommandOutput>{
        const command = new ListObjectsV2Command({
            Bucket,
            Prefix:`${APPLICATION_NAME}/${prefix}`
        })
         
        return await this.client.send(command)

    }


    async deleteFolderByPrefix({
        Bucket = AWS_BUCKET_NAME,
        prefix   //مسار الفايل
    }:{
        Bucket?:string,
        prefix:string
    }):Promise<DeleteObjectCommandOutput>{
        const result = await this.listFolderDir({Bucket,prefix})
        const Keys = result.Contents?.map(ele=>{return {Key:ele.Key}}) as {Key:string}[]
        return await this.deleteAssets({Bucket,Keys})

    }

}

export const s3Service = new S3Service()   //single tone