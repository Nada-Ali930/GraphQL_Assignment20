"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signupSchema = exports.resetForgotPasswordSchema = exports.loginSchema = exports.ConfirmEmailSchema = exports.resendConfirmEmailSchema = void 0;
const zod_1 = require("zod");
const validation_1 = require("../../common/validation");
exports.resendConfirmEmailSchema = {
    body: zod_1.z.strictObject({
        email: validation_1.generalValidationFields.email,
    })
};
exports.ConfirmEmailSchema = {
    body: exports.resendConfirmEmailSchema.body.safeExtend({
        otp: validation_1.generalValidationFields.otp,
    })
};
exports.loginSchema = {
    body: exports.resendConfirmEmailSchema.body.safeExtend({
        password: validation_1.generalValidationFields.password,
        FCM: zod_1.z.string().optional()
    })
};
exports.resetForgotPasswordSchema = {
    body: exports.ConfirmEmailSchema.body.safeExtend({
        password: validation_1.generalValidationFields.password,
        confirmPassword: validation_1.generalValidationFields.confirmPassword
    }).refine((data) => {
        return data.password === data.confirmPassword;
    }, { error: "password missmatch with confirm password" })
};
exports.signupSchema = {
    body: exports.loginSchema.body.safeExtend({
        username: validation_1.generalValidationFields.username,
        confirmPassword: validation_1.generalValidationFields.confirmPassword,
        phone: validation_1.generalValidationFields.phone.optional()
    }).refine((data) => {
        return data.password === data.confirmPassword;
    }, { error: "password missmatch with confirm password" })
};
