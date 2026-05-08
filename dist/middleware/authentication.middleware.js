"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authentication = void 0;
const token_enum_1 = require("./../common/enums/token.enum");
const exceptions_1 = require("../common/exceptions");
const services_1 = require("../common/services");
const authentication = (tokenType = token_enum_1.tokenTypeEnum.Access) => {
    return async (req, res, next) => {
        const tokenService = new services_1.TokenService();
        const [schema, credentials] = req.headers.authorization?.split(" ") || [];
        if (!schema || !credentials) {
            throw new exceptions_1.UnAutherizedException("missing authentication key or Invalid approach");
        }
        switch (schema) {
            case "Basic":
                break;
            default:
                const { user, decodedToken } = await tokenService.decodeToken({ token: credentials, tokenType });
                req.user = user;
                req.decodedToken = decodedToken;
                break;
        }
        next();
    };
};
exports.authentication = authentication;
