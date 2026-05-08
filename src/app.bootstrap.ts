// import express ,{type Express,type Request,type Response, type NextFunction} from 'express'
import express from 'express'
import type { Express, Request, Response,  NextFunction}  from 'express'
import { authRouter, postRouter, userRouter } from './modules';
import { authentication, globalErrorHandeler } from './middleware';
import { PORT } from './config/config';
import connectDB from './DB/connection.db';
import {  redisService, s3Service } from './common/services';
import cors from "cors";
import { successResponse } from './common/response';
import {pipeline} from 'node:stream'  //callback
import { promisify } from 'node:util';  //callback =>promise (async,await)
import { schema } from './modules/index';

// import {  GraphQLBoolean, GraphQLInputObjectType, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from 'graphql';
import { createHandler } from 'graphql-http/lib/use/express';


const s3WriteStream = promisify(pipeline)


const bootstrap = async():Promise<void>=>{
   const app:Express = express();
   app.use(cors(),express.json())
   app.get("/",(req:express.Request,res:express.Response,next:express.NextFunction):Response=>{
    return res.status(200).json({message:"Landing page"})
   })

   app.all("/graphql",authentication(),createHandler({schema:schema , context:(req)=>({user:req.raw.user,decodedToken:req.raw.decodedToken})}))
   //application-routing
   app.use("/auth",authRouter)
   app.use("/user",userRouter)
   app.use("/post",postRouter)

   app.get("/upload/*path",async (req:express.Request,res:express.Response,next:express.NextFunction)=>{
      const {download,fileName} = req.query as {download:string,fileName:string}
      const {path} = req.params as {path:string[]}
      const Key = path.join("/")
      const {Body,ContentType} = await s3Service.getAsset({Key})  //stream
      res.setHeader(   //define type
         "Content-Type",
         ContentType || "application/octet-stream"  // _ || stream
      )
      res.set("Cross-Origin-Resourse-Policy","cross-origin")
      if(download==="true"){
         res.setHeader("Content-Disposition",`attachment;filename="${fileName || Key.split("/").pop()}"`)//download
      }
      return await s3WriteStream(Body as NodeJS.ReadableStream,res)  //src of information
      // return successResponse({res,data:{params:req.params,Key,ata:{Body,ContentType}}})
   })
   app.get("/pre-signed/*path",async (req:express.Request,res:express.Response,next:express.NextFunction)=>{
      const {download,fileName} = req.query as {download:string,fileName:string}
      const {path} = req.params as {path:string[]}
      const Key = path.join("/")
      const url = await s3Service.createPresignedFetchLink({Key,download,fileName})
      return successResponse({res,data:{url}})
      
   })
   app.get("/*dummy",(req:Request,res:Response,next:NextFunction)=>{
     res.status(404).json({message:"Invalid application routing"})
   })
   //application-routing
   app.use(globalErrorHandeler)
   //connect-database
   await connectDB()
   await  redisService.connect()


   app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT} 🚀`);
   })
   console.log("application bootstraped successfuly 👌");
   
}

export default bootstrap




   // try {
      // const user = await new UserModel({
      //   username:"ali elwan",
      //   password:"986888888",
      //   provider:ProviderEnum.System,
      //   email:`${Date.now()}@gmail.com`,
      //   phone:"01207237036",
      //   extra:{
      //    name:"lol lol"
      //   }
      // }).save()

      // const user = await UserModel.findOne({slug:{$exists:true}}).select("extra.name")
      // await user.updateOne({gender:0})
      // user.gender = GenderEnum.Female
      // await user.save()

      // user.gender=GenderEnum.Female;
      // await user.save()

      // const userRepository = new UserRepository()
      // const user = await userRepository.findOne({
      //    filter:{
      //       _id:Types.ObjectId.createFromHexString("69d962f948fb6f8508903b85"),
      //       gender:GenderEnum.Male,
      //       // deletedAt:{$exists:false}
      //       paranoId:false
      //    }})

      // const user = await userRepository.findById({
      //       _id:Types.ObjectId.createFromHexString("69d962f948fb6f8508903b85")
      // })

      // const user = await userRepository.find({filter:{
      //     paranoId:false,
      //     deletedAt:{$exists:true}
      // }})

      // const user = await userRepository.findOneAndUpdate({filter:{
      //   _id:Types.ObjectId.createFromHexString("69d962f948fb6f8508903b85")
      // },
      // update:{
      //    gender:GenderEnum.Male,
      //    restoredAt: new Date(),
      //    // paranoId:false
      // }})
      // console.log(user);

      // const user = await userRepository.deleteOne({filter:{
      //   _id:Types.ObjectId.createFromHexString("69d964db3bed90b05b6b1aca"),
      //   force:true
      // }
      // })
      // console.log(user);
      
      // const user = await userRepository.insertMany({data:[{username:"ali elwan",email:`${Date.now()}@gmail.com`,password:"986888888"}]})
   // } catch (error) {
   //    console.log(error);
   // }








   // app.get("/sayHi",(req:express.Request,res:express.Response,next:express.NextFunction)=>{
   //    return successResponse({res,data:{message:"Hello world"}})
   // })
   // const schema =new GraphQLSchema({
   //    query:new GraphQLObjectType({
   //       name:"RootQuerySchema",
   //       fields:{
   //          sayHi:{
   //             type:GraphQLString,
   //             resolve:()=>{
   //                return "Hello World"
   //             }
   //          }
   //       }
   //    })
   // })
   // app.all("/graphql",createHandler({schema}))




   // app.post("/send-notification",async(req:express.Request,res:express.Response,next:express.NextFunction):Promise<express.Response>=>{
   //    console.log({token:req.body.token});
   //    await notificationService.sendNotification({
   //       token:req.body.token,
   //       data:{
   //          title:"First Time",
   //          body:`Welcome to Social Media Application 👋`
   //       }
   //    })
   //  return res.status(200).json({message:"Landing page"})
   // })




   //    const schema = new GraphQLSchema({
   //    query:new GraphQLObjectType({
   //       name:"RootSchemaQuery",
   //       // description:"optional text to enhance understand api",
   //       fields:{
   //          sayHi:{
   //             type:new GraphQLObjectType({
   //                name:"SayHiResponse",
   //                fields:{
   //                   message:{type:GraphQLString}
   //                }
   //             }),
   //             resolve:():{message:string}=>{
   //                return {message:"hello"}
   //             }
   //          },
   //          welcome:{
   //             type:GraphQLString,
   //             description:"test welcome point",
   //             resolve:()=>{
   //                return "Wellcome"
   //             }
   //          }
   //       }
   //    }),
   //    mutation:new GraphQLObjectType({
   //       name:"RootSchemaQuery2",
   //       // description:"optional text to enhance understand api",
   //       fields:{
   //          sayHi:{
   //             type:new GraphQLObjectType({
   //                name:"SayHiResponse2",
   //                fields:{
   //                   message:{type:GraphQLString}
   //                }
   //             }),
   //             resolve:():{message:string}=>{
   //                return {message:"hello"}
   //             }
   //          },
   //          welcome:{
   //             type:GraphQLString,
   //             description:"test welcome point",
   //             resolve:()=>{
   //                return "Wellcome"
   //             }
   //          }
   //       }
   //    })
   // })

   //    const delay = (ms:number)=> new Promise(res=>setTimeout(res,ms))
   // let x = 0
   // const schema = new GraphQLSchema({
   //    query:new GraphQLObjectType({
   //       name:"RootSchemaQuery",
   //       // description:"optional text to enhance understand api",
   //       fields:{
   //          welcome:{
   //             type:GraphQLString,
   //             description:"test welcome point",
   //             resolve:async()=>{
   //                let before = x;
   //                await delay(35)
   //                x=x+1
   //                return `Q1:Before::${before} and after ${x}`
   //             }
   //          },
   //          welcome2:{
   //             type:GraphQLString,
   //             description:"test welcome point",
   //             resolve:()=>{
   //                let before =x 
   //                x=x+1
   //                return `Q1:Before::${before} and after ${x}`
   //             }
   //          }
   //       }
   //    }),
   //    mutation:new GraphQLObjectType({
   //       name:"RootSchemaQuery2",
   //       // description:"optional text to enhance understand api",
   //       fields:{
   //          welcome:{
   //             type:GraphQLString,
   //             description:"test welcome point",
   //             resolve:async()=>{
   //                let before = x;
   //                await delay(35)
   //                x=x+1
   //                return `Q1:Before::${before} and after ${x}`
   //             }
   //          },
   //          welcome2:{
   //             type:GraphQLString,
   //             description:"test welcome point",
   //             resolve:()=>{
   //                let before =x 
   //                x=x+1
   //                return `Q1:Before::${before} and after ${x}`
   //             }
   //          }
   //       }
   //    })
   // })

   // welcome:{
   //             type:new GraphQLNonNull(GraphQLString),
   //             description:"test welcome point",
   //             args:{  //inputs
   //                search:{type:GraphQLString,description:"search Key"},
   //                name:{type: GraphQLString,description:"search Key"},
   //                data:{type:new GraphQLInputObjectType({
   //                   name:"input",
   //                   fields:{
   //                      match:{type:GraphQLBoolean}
   //                   }
   //                })}
   //             },
   //             resolve:async(parent:unknown,args:any):Promise<string>=>{
   //                console.log(args);
   //                return `Hi`
   //             }
   //          }



// const users:any[] = [{username:"nada", email:"n@gmail.com"},{username:"nour", email:"no@gmail.com"}]
//       const delay = (ms:number)=> new Promise(res=>setTimeout(res,ms))
//    let x = 0
//    const schema = new GraphQLSchema({
//       query:new GraphQLObjectType({
//          name:"RootSchemaQuery",
//          // description:"optional text to enhance understand api",
//          fields:{
//             welcome:{
//                type:new GraphQLNonNull(new GraphQLObjectType({
//                   name:"OneUserType",
//                   fields:{
//                      username:{type:GraphQLString},
//                      email:{type:new GraphQLNonNull(GraphQLString)}
//                   }

//                })),
//                description:"test welcome point",
//                args:{  //inputs
//                   name:{type: GraphQLString,description:"search Key"},
//                },
//                resolve:async(parent:unknown,args:any):Promise<string>=>{
//                   const user = users.find(ele=>{return ele.username == args.name})
//                   return user
//                }
//             },
//             welcome2:{
//                type:GraphQLString,
//                description:"test welcome point",
//                resolve:()=>{
//                   return `Hi`
//                }
//             }
//          }
//       }),
//       mutation:new GraphQLObjectType({
//          name:"RootSchemaQuery2",
//          // description:"optional text to enhance understand api",
//          fields:{
//             welcome:{
//                type:GraphQLString,
//                description:"test welcome point",
//                resolve:async()=>{
//                   let before = x;
//                   await delay(35)
//                   x=x+1
//                   return `Q1:Before::${before} and after ${x}`
//                }
//             },
//             welcome2:{
//                type:GraphQLString,
//                description:"test welcome point",
//                resolve:()=>{
//                   let before =x 
//                   x=x+1
//                   return `Q1:Before::${before} and after ${x}`
//                }
//             }
//          }
//       })
//    })

//   app.all("/graphql",createHandler({schema}))