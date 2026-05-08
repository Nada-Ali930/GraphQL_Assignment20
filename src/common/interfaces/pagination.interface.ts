import { HydratedDocument } from "mongoose";


export interface Ipaginate <TRawDoc>{
    docs:HydratedDocument<TRawDoc>[],
    currentPage?:number | string | undefined,
    pages?:number | string |undefined,
    size?:number | string |undefined
}