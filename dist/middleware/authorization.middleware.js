"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLAuthorization = exports.authorization = void 0;
const exceptions_1 = require("../common/exceptions");
const authorization = (accessRules) => {
    return async (req, res, next) => {
        if (!accessRules.includes(req.user.role)) {
            throw new exceptions_1.ForbiddenException("Not authorized account");
        }
        return next();
    };
};
exports.authorization = authorization;
const GQLAuthorization = async (accessRules, user) => {
    if (!accessRules.includes(user.role)) {
        throw (0, exceptions_1.MapGraphQLError)(new exceptions_1.ForbiddenException("Not authorized account"));
    }
    return true;
};
exports.GQLAuthorization = GQLAuthorization;
