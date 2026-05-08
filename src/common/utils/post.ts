import { HydratedDocument } from 'mongoose';
import { AvailabilityEnum } from "../enums"
import { IUser } from '../interfaces';

export const getAvailability = (user:HydratedDocument<IUser>)=>{
    return [
        {availability:AvailabilityEnum.Public},
        {availability:AvailabilityEnum.Only_Me,createdBy:user._id},
        {availability:AvailabilityEnum.Friends,createdBy:{$in:[user._id,...user.friends||[]]}},
        {tags:{$in:[user._id]}}
    ]
}