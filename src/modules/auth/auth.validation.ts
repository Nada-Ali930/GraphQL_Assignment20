import {z} from 'zod'
import { generalValidationFields } from '../../common/validation'

export const resendConfirmEmailSchema = {
    body:z.strictObject({
        email:generalValidationFields.email,
    })
}
export const ConfirmEmailSchema = {
    body:resendConfirmEmailSchema.body.safeExtend({
        otp:generalValidationFields.otp,
    })
}
export const loginSchema = {
    body:resendConfirmEmailSchema.body.safeExtend({
        password:generalValidationFields.password,
        FCM:z.string().optional()
    })
}
export const resetForgotPasswordSchema = {
    body:ConfirmEmailSchema.body.safeExtend({
        password:generalValidationFields.password,
        confirmPassword:generalValidationFields.confirmPassword
    }).refine((data)=>{
        return data.password === data.confirmPassword
    },{error:"password missmatch with confirm password"})
}

export const signupSchema = {
    body:loginSchema.body.safeExtend({  //extend
        username:generalValidationFields.username,
        confirmPassword:generalValidationFields.confirmPassword,
        phone:generalValidationFields.phone.optional()
    }).refine((data)=>{
        return data.password === data.confirmPassword
    },{error:"password missmatch with confirm password"})
}




// import {z} from 'zod'

// export const loginSchema = {
//     body:z.strictObject({
//         email:z.email(),
//         password:z.string().regex(/^\w{8,16}$/)
//     })
// }

// export const signupSchema = {
//     body:loginSchema.body.safeExtend({  //extend
//         username:z.string({error:"usernsme is mandatory"}).min(2,{error:"min is 2 char"}).max(25,{error:"max is 25 char"}),
//         confirmPassword:z.string()
//     }).refine((data)=>{
//         return data.password === data.confirmPassword
//     },{error:"password missmatch with confirm password"})
// }




// .superRefine((data,context)=>{
//         if(data.confirmPassword !== data.password){
//             context.addIssue({
//                 path:['confirmPassword'],
//                 message:"password missmatch with confirm password",
//                 code:"custom"
//             })
//         }

//         if(data.email.includes(".lol")){
//             context.addIssue({
//                 path:['email'],
//                 message:"invalid domain",
//                 code:"custom"
//             })
//         }
//     })