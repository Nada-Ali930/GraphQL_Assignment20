"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const notification_service_1 = require("./../../common/services/notification.service");
const token_service_1 = require("./../../common/services/token.service");
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../DB/repository");
const security_1 = require("../../common/utils/security");
const email_1 = require("../../common/utils/email");
const services_1 = require("../../common/services");
const enums_1 = require("../../common/enums");
const otp_1 = require("../../common/utils/otp");
const google_auth_library_1 = require("google-auth-library");
const config_1 = require("../../config/config");
class AuthenticationService {
    userRepository;
    redis;
    tokenService;
    notification;
    constructor() {
        this.userRepository = new repository_1.UserRepository();
        this.redis = services_1.redisService;
        this.tokenService = new token_service_1.TokenService();
        this.notification = notification_service_1.notificationService;
    }
    async sendEmailOtp({ email, subject, title }) {
        const isBlockedTTL = await this.redis.ttl(this.redis.blockOtpKey({ email, subject }));
        if (isBlockedTTL > 0) {
            throw new exceptions_1.BadRequestException(`sorry we cannot request new otp while are blocked please try again after ${isBlockedTTL}`);
        }
        const remainingOtpTTL = await this.redis.ttl(this.redis.otpKey({ email, subject }));
        if (remainingOtpTTL > 0) {
            throw new exceptions_1.BadRequestException(`sorry we cannot request new otp while current otp still active please try again after ${remainingOtpTTL}`);
        }
        const maxTrial = await this.redis.get(this.redis.maxAttempsOtpKey({ email, subject }));
        if (maxTrial >= 3) {
            await this.redis.set({
                key: this.redis.blockOtpKey({ email, subject }),
                value: 1,
                ttl: 7 * 60
            });
            throw new exceptions_1.BadRequestException(`you have reached max trial`);
        }
        const code = await (0, otp_1.createRondomOtp)();
        await this.redis.set({
            key: this.redis.otpKey({ email, subject }),
            value: await (0, security_1.generateHash)({ plaintext: `${code}` }),
            ttl: 120
        });
        email_1.emailEvent.emit("sendEmail", async () => {
            await (0, email_1.sendEmail)({
                to: email,
                subject,
                html: (0, email_1.emailTemplete)({ code, title })
            });
            await this.redis.incr(this.redis.maxAttempsOtpKey({ email, subject }));
        });
    }
    async login(inputs, issuer) {
        const { email, password, FCM } = inputs;
        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: enums_1.ProviderEnum.System,
                confirmEmail: { $exists: true }
            }
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Invalid login credentials");
        }
        if (!await (0, security_1.compareHash)({ plaintext: password, ciphertext: user.password })) {
            throw new exceptions_1.NotFoundException("Invalid login credentials");
        }
        if (FCM) {
            await this.redis.addFCM(user._id, FCM);
            const tokens = await this.redis.getFCMs(user._id);
            if (tokens.length) {
                await this.notification.sendNotifications({ tokens, data: { title: "Login", body: `New Login at ${new Date()}` } });
            }
        }
        return await this.tokenService.createLoginCredentials(user, issuer);
    }
    async signup({ email, username, password, phone }) {
        const checkUserExist = await this.userRepository.findOne({
            filter: { email },
            projection: "email",
            options: { lean: true }
        });
        console.log(checkUserExist);
        if (checkUserExist) {
            throw new exceptions_1.ConflictException("Email Exist");
        }
        const user = await this.userRepository.createOne({
            data: {
                email,
                username,
                password,
                phone: phone
            }
        });
        if (!user) {
            throw new exceptions_1.BadRequestException("fail");
        }
        await this.sendEmailOtp({ email, subject: enums_1.EmailEnum.confirmEmail, title: "Verify Email" });
        return user.toJSON();
    }
    async confirmEmail({ email, otp }) {
        const account = await this.userRepository.findOne({
            filter: { email, confirmEmail: { $exists: false }, provider: enums_1.ProviderEnum.System }
        });
        if (!account) {
            throw new exceptions_1.NotFoundException("Fail to find matching account");
        }
        const hashOtp = await this.redis.get(this.redis.otpKey({ email, subject: enums_1.EmailEnum.confirmEmail }));
        if (!hashOtp) {
            throw new exceptions_1.NotFoundException("Expired OTP");
        }
        if (!await (0, security_1.compareHash)({ plaintext: otp, ciphertext: hashOtp })) {
            throw new exceptions_1.ConflictException("Invalid otp");
        }
        account.confirmEmail = new Date();
        await account.save();
        await this.redis.deletekey(await this.redis.keys(this.redis.otpKey({ email })));
        return;
    }
    async resendConfirmEmail({ email }) {
        const account = await this.userRepository.findOne({
            filter: { email, confirmEmail: { $exists: false }, provider: enums_1.ProviderEnum.System }
        });
        if (!account) {
            throw new exceptions_1.NotFoundException("Fail to find matching account");
        }
        await this.sendEmailOtp({ email, subject: enums_1.EmailEnum.confirmEmail, title: "Verify Email" });
        return;
    }
    async verifyGoogleAccount(idToken) {
        const client = new google_auth_library_1.OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: config_1.CLIENT_IDS,
        });
        const payload = ticket.getPayload();
        if (!payload?.email_verified) {
            throw new exceptions_1.BadRequestException("Invalid Id token Payload");
        }
        return payload;
    }
    async LoginWithGmail(idToken, issuer) {
        const payload = await this.verifyGoogleAccount(idToken);
        const user = await this.userRepository.findOne({
            filter: { email: payload.email, provider: enums_1.ProviderEnum.Google }
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Not Register Account");
        }
        return await this.tokenService.createLoginCredentials(user, issuer);
    }
    async signupWithGmail(idToken, issuer) {
        const payload = await this.verifyGoogleAccount(idToken);
        console.log(payload);
        const checkUserExist = await this.userRepository.findOne({
            filter: { email: payload.email }
        });
        if (checkUserExist) {
            if (checkUserExist.provider != enums_1.ProviderEnum.Google) {
                throw new exceptions_1.ConflictException("Invalid provider");
            }
            return { status: 200, credentials: await this.LoginWithGmail(idToken, issuer) };
        }
        const user = await this.userRepository.createOne({
            data: {
                firstName: payload.given_name,
                lastName: payload.family_name,
                email: payload.email,
                profilePicture: payload.picture,
                confirmEmail: new Date(),
                provider: enums_1.ProviderEnum.Google
            }
        });
        return { status: 201, credentials: await this.tokenService.createLoginCredentials(user, issuer) };
    }
    async requestForgotPasswordOtp({ email }) {
        const account = await this.userRepository.findOne({
            filter: { email, confirmEmail: { $exists: true }, provider: enums_1.ProviderEnum.System }
        });
        if (!account) {
            throw new exceptions_1.NotFoundException("Fail to find matching account");
        }
        await this.sendEmailOtp({ email, subject: enums_1.EmailEnum.ForgotPassword, title: "Reset Code" });
        return;
    }
    async verifyForgotPasswordOtp({ email, otp }) {
        const hashOtp = await this.redis.get(this.redis.otpKey({ email, subject: enums_1.EmailEnum.ForgotPassword }));
        if (!hashOtp) {
            throw new exceptions_1.NotFoundException("Expired Otp");
        }
        if (!await (0, security_1.compareHash)({ plaintext: otp, ciphertext: hashOtp })) {
            throw new exceptions_1.ConflictException("Invalid otp");
        }
        return;
    }
    async resetForgotPasswordOtp({ email, otp, password }) {
        await this.verifyForgotPasswordOtp({ email, otp });
        const user = await this.userRepository.findOneAndUpdate({
            filter: { email, confirmEmail: { $exists: true }, provider: enums_1.ProviderEnum.System },
            update: {
                password: await (0, security_1.generateHash)({ plaintext: password }),
                changeCredentialsTime: new Date()
            },
            options: { new: true }
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("account not exist");
        }
        const tokenkeys = await this.redis.keys(this.redis.baseRevokeTokenKey(user._id));
        const otpKeys = await this.redis.keys(this.redis.otpKey({ email, subject: enums_1.EmailEnum.ForgotPassword }));
        await this.redis.deletekey([...tokenkeys, ...otpKeys]);
        return;
    }
}
exports.default = new AuthenticationService();
