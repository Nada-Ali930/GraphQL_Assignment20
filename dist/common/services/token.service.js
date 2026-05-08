"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const redis_service_1 = require("./redis.service");
const user_repository_1 = require("./../../DB/repository/user.repository");
const enums_1 = require("../enums");
const config_1 = require("./../../config/config");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const token_enum_1 = require("../enums/token.enum");
const exceptions_1 = require("../exceptions");
const node_crypto_1 = require("node:crypto");
class TokenService {
    userRepository;
    redis;
    constructor() {
        this.userRepository = new user_repository_1.UserRepository();
        this.redis = redis_service_1.redisService;
    }
    sign = async ({ payload, secret = config_1.USER_ACCESS_TOKEN_SECRET_KEY, options }) => {
        return jsonwebtoken_1.default.sign(payload, secret, options);
    };
    verify = async ({ token, secret = config_1.USER_ACCESS_TOKEN_SECRET_KEY, }) => {
        return jsonwebtoken_1.default.verify(token, secret);
    };
    detectSignturesLevel = async (role) => {
        let signatures;
        switch (role) {
            case enums_1.RoleEnum.Admin:
                signatures = { accessSignture: config_1.SYSTEM_ACCESS_TOKEN_SECRET_KEY, refreshSignture: config_1.SYSTEM_REFRESH_TOKEN_SECRET_KEY };
                break;
            default:
                signatures = { accessSignture: config_1.USER_ACCESS_TOKEN_SECRET_KEY, refreshSignture: config_1.USER_REFRESH_TOKEN_SECRET_KEY };
                break;
        }
        return signatures;
    };
    getTokenSignture = async (tokenType = token_enum_1.tokenTypeEnum.Access, role) => {
        const signatures = await this.detectSignturesLevel(role);
        let signature = undefined;
        switch (tokenType) {
            case token_enum_1.tokenTypeEnum.Refresh:
                signature = signatures.refreshSignture;
                break;
            default:
                signature = signatures.accessSignture;
                break;
        }
        return signature;
    };
    decodeToken = async ({ token, tokenType = token_enum_1.tokenTypeEnum.Access }) => {
        const decodedToken = jsonwebtoken_1.default.decode(token);
        if (!decodedToken?.aud?.length) {
            throw new exceptions_1.BadRequestException("Missing token audience");
        }
        const [tokenApproach, level] = decodedToken.aud || [];
        if (tokenApproach == undefined || level == undefined) {
            throw new exceptions_1.BadRequestException("Missing token audience");
        }
        if (tokenType !== tokenApproach) {
            throw new exceptions_1.ConflictException(`unexpected token mechanism we expected ${tokenType} while have used ${tokenApproach}`);
        }
        if (decodedToken.jti && await this.redis.get(this.redis.revokeTokenKey({ userId: decodedToken.sub, jti: decodedToken.jti }))) {
            throw new exceptions_1.UnAutherizedException("Invalid login session");
        }
        const secret = await this.getTokenSignture(tokenApproach, level);
        const verifiyData = jsonwebtoken_1.default.verify(token, secret);
        const user = await this.userRepository.findOne({
            filter: {
                _id: verifiyData.sub
            }
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Not Register Account");
        }
        if (user.changeCredentialTime && user.changeCredentialTime?.getTime() >= (decodedToken.iat || 0) * 1000) {
            throw new exceptions_1.UnAutherizedException("Invalid Login Session");
        }
        return { user, decodedToken };
    };
    createLoginCredentials = async (user, issuer) => {
        const { accessSignture, refreshSignture } = await this.detectSignturesLevel(user.role);
        const jwtid = (0, node_crypto_1.randomUUID)();
        const access_token = await this.sign({
            payload: { sub: user._id, extra: 250 },
            secret: accessSignture,
            options: {
                issuer,
                audience: [token_enum_1.tokenTypeEnum.Access, user.role],
                expiresIn: config_1.ACCESS_TOKEN_EXPIRES_IN,
                jwtid
            }
        });
        const refresh_token = await this.sign({
            payload: { sub: user._id, extra: 250 },
            secret: refreshSignture,
            options: {
                issuer,
                audience: [token_enum_1.tokenTypeEnum.Refresh, user.role],
                expiresIn: config_1.REFRESH_TOKEN_EXPIRES_IN,
                jwtid
            }
        });
        return { access_token, refresh_token };
    };
    createRevokeToken = async ({ userId, jti, ttl }) => {
        await this.redis.set({
            key: this.redis.revokeTokenKey({ userId, jti }),
            value: jti,
            ttl
        });
        return;
    };
}
exports.TokenService = TokenService;
