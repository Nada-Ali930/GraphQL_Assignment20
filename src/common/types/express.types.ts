import { HydratedDocument } from 'mongoose';
import { IUser } from '../interfaces';
import { JwtPayload } from 'jsonwebtoken';

declare module "express-serve-static-core"{
    interface Request{
        user:HydratedDocument<IUser>,
        decodedToken:JwtPayload
    }
}


export interface IAuthUser {
    user:HydratedDocument<IUser>,
    decodedToken:JwtPayload
}