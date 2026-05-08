"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorization = void 0;
const authorization = (accessRules = []) => {
    return async (req, res, next) => {
        if (!accessRules.includes(req.user.role)) {
            throw ForbiddenException({ message: "Not authorized account" });
        }
        next();
    };
};
exports.authorization = authorization;
