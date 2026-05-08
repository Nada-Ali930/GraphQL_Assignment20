import type { Request } from 'express';
// C:\Users\pc\AppData\Local\Temp   or %Temp%
import multer from "multer"
import { randomUUID } from "node:crypto"
import {tmpdir} from 'node:os'
import { StorageApproachEnum } from '../../enums';
import { fileFilter } from './validation.multer';

export const cloudFileUpload = ({
    storageApproach=StorageApproachEnum.Memory,
    validation=[],
    maxSize = 2     //megabytes 
}:{
    storageApproach?:StorageApproachEnum,
    validation?:string[],
    maxSize?:number
})=>{
    // const storage = multer.memoryStorage()   //RAM

    const storage = storageApproach == StorageApproachEnum.Memory ? multer.memoryStorage() : multer.diskStorage({
        destination:function(req:Request, file:Express.Multer.File, callback: (error: Error | null, destination: string) => void) {
            callback(null,tmpdir())
        },
        filename:function(req:Request, file:Express.Multer.File, callback: (error: Error | null, destination: string) => void) {
            callback(null,`${randomUUID()}__${file.originalname}`)  //name+extention
        }
    })
    return multer({fileFilter:fileFilter(validation),storage,limits:{fileSize:maxSize*1024*1024}}) //bits
}




















    // console.log(tmpdir())   // C:\Users\pc\AppData\Local\Temp 