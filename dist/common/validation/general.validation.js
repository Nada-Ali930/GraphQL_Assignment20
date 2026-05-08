"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginationValidationSchema = exports.generalValidationFields = void 0;
const mongoose_1 = require("mongoose");
const zod_1 = require("zod");
exports.generalValidationFields = {
    id: zod_1.z.string().refine(value => { return mongoose_1.Types.ObjectId.isValid(value); }, "Invalid ObjectId"),
    email: zod_1.z.email({ error: "Invalid Email adress" }),
    password: zod_1.z.string({ error: "password is required" }).regex(/^\w{8,16}$/),
    phone: zod_1.z.string({ error: "Phone is required" }).regex(/^(00201|\+201|01)(0|1|2|5)\d{8}$/),
    username: zod_1.z.string({ error: "usernsme is mandatory" }).min(2, { error: "min is 2 char" }).max(25, { error: "max is 25 char" }),
    confirmPassword: zod_1.z.string({ error: "confirm password is required" }),
    otp: zod_1.z.string({ error: "otp is required" }).regex(/^\d{6}$/),
    file: function (mimetype) {
        return zod_1.z.strictObject({
            fieldname: zod_1.z.string(),
            originalname: zod_1.z.string(),
            encoding: zod_1.z.string(),
            mimetype: zod_1.z.enum(mimetype),
            buffer: zod_1.z.any().optional(),
            path: zod_1.z.any().optional(),
            size: zod_1.z.number()
        }).superRefine((args, ctx) => {
            if (!args.path && !args.buffer) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['buffer'],
                    message: "buffer is required"
                });
            }
        });
    }
};
exports.paginationValidationSchema = {
    query: zod_1.z.strictObject({
        page: zod_1.z.coerce.number().optional(),
        size: zod_1.z.coerce.number().optional(),
        search: zod_1.z.string().optional(),
    })
};
