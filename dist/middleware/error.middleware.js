"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandeler = void 0;
const globalErrorHandeler = (error, req, res, next) => {
    if (error.name == "MulterError") {
        error.statusCode = 400;
    }
    const status = error.statusCode || 500;
    return res.status(status).json({
        message: error.message || 'internal server error',
        error, cause: error.cause, stack: error.stack
    });
};
exports.globalErrorHandeler = globalErrorHandeler;
