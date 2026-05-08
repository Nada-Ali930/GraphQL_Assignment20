"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const redis_service_1 = require("./../../common/services/redis.service");
const enums_1 = require("../../common/enums");
const config_1 = require("../../config/config");
const exceptions_1 = require("../../common/exceptions");
const services_1 = require("../../common/services");
const repository_1 = require("../../DB/repository");
class UserService {
    redis;
    tokenService;
    userReposatory;
    s3;
    constructor() {
        this.redis = redis_service_1.redisService;
        this.userReposatory = new repository_1.UserRepository();
        this.tokenService = new services_1.TokenService();
        this.s3 = services_1.s3Service;
    }
    async profileImage({ ContentType, Originalname }, user) {
        const { url, Key } = await this.s3.createPresignedUploadLink({
            path: `Users/${user._id.toString()}/Profile`,
            ContentType,
            Originalname
        });
        return { user, url };
    }
    async profileCoverImages(files, user) {
        const oldUrls = user.profileCoverPictures;
        const urls = await this.s3.uploadAssets({
            files,
            path: `Users/${user._id.toString()}/Profile/Cover`,
            storageApproach: enums_1.StorageApproachEnum.Disk,
            uploadApproach: enums_1.UploadApproachEnum.Large
        });
        user.profileCoverPictures = urls;
        await user.save();
        if (oldUrls?.length) {
            await this.s3.deleteAssets({
                Keys: oldUrls.map(ele => { return { Key: ele }; })
            });
        }
        return user.toJSON();
    }
    async profile(user) {
        await user.populate([{ path: "friends" }]);
        return user.toJSON();
    }
    async logout({ flag }, user, { jti, iat, sub }) {
        let status = 200;
        switch (flag) {
            case enums_1.LogoutEnum.All:
                user.changeCredentialTime = new Date();
                await user.save();
                await this.redis.deletekey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)));
                break;
            default:
                await this.tokenService.createRevokeToken({
                    userId: sub,
                    jti,
                    ttl: iat + config_1.REFRESH_TOKEN_EXPIRES_IN
                });
                status = 201;
                break;
        }
        return status;
    }
    async rotateToken(user, { jti, iat, sub }, issuer) {
        if ((iat + config_1.ACCESS_TOKEN_EXPIRES_IN) * 1000 >= Date.now() + (30000)) {
            throw new exceptions_1.ConflictException("Current access Token Still valid");
        }
        await this.tokenService.createRevokeToken({
            userId: sub,
            jti,
            ttl: iat + config_1.REFRESH_TOKEN_EXPIRES_IN
        });
        return this.tokenService.createLoginCredentials(user, issuer);
    }
    async deleteProfile(user) {
        const account = await this.userReposatory.deleteOne({ filter: { _id: user._id, force: true } });
        if (!account.deletedCount) {
            throw new exceptions_1.NotFoundException("Invalid account");
        }
        await this.s3.deleteFolderByPrefix({ prefix: `Users/${user._id.toString()}` });
        return account;
    }
}
exports.UserService = UserService;
exports.default = new UserService();
