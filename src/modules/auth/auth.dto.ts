import {z} from 'zod'
import { ConfirmEmailSchema, loginSchema, resendConfirmEmailSchema, signupSchema } from './auth.validation';


export type LoginDto = z.infer<typeof loginSchema.body>
export type SignupDto = z.infer<typeof signupSchema.body>

export type ConfirmEmailDto = z.infer<typeof ConfirmEmailSchema.body>
export type resendConfirmEmailDto = z.infer<typeof resendConfirmEmailSchema.body>



// export interface LoginDto {
//    email:string;
//    password:string;
// }
// export interface SignupDto extends LoginDto{
//    username:string;
//    confirmPassword:string;
// }