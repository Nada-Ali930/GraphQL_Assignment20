import type{ NextFunction, Request, Response } from "express"
import { BadRequestException, MapGraphQLError } from "../common/exceptions"
import { ZodError, ZodType } from "zod"

type KeyRequestType = keyof Request  //body | params |headers |.....
type SchemaType = Partial<Record<KeyRequestType,ZodType>>  //key=>body | params |headers   value=> zod type
type IssuesType = Array<{
    key:KeyRequestType,
    issues:Array<{
        message:string,
        path:Array<(symbol|number|string|undefined|null)>
    }>
}>
// type IssuesType = {
//     key:KeyRequestType,
//     issues:{
//         message:string,
//         path:(symbol|number|string|undefined|null)[]
//     }[]
// }[]
export const validation = (schema:SchemaType)=>{
   return (req:Request,res:Response,next:NextFunction)=>{
    // console.log(Object.keys(schema));  //body
    const issues: IssuesType = []
    for (const key of Object.keys(schema) as KeyRequestType[]) {
        if(!schema[key]) continue;  //more save
        //add post
        if(req.file){
            req.body.file = req.file
        }
        if(req.files){
            console.log(req.files);
            req.body.files = req.files

        }
        //
        const validationResult = schema[key].safeParse(req[key])
        if(!validationResult.success){
            const error = validationResult.error as ZodError
            issues.push({key,issues:error.issues.map(issue=>{return {path:issue.path,message:issue.message}})})
        }
    }
    if(issues.length){
        throw new BadRequestException("validation Error",{issues})
    }
      next()
   }
}

export const GQLValidation = async<T>(schema:ZodType,args:T):Promise<Boolean>=>{
    const validationResult = schema.safeParse(args)
    if(!validationResult.success){
        throw MapGraphQLError(new BadRequestException("Validation Error",{issues:validationResult.error.issues.map(issue=>{return {path:issue.path,message:issue.message}})}))    
    }
    return true
}