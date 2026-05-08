"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogoutEnum = exports.tokenTypeEnum = void 0;
var tokenTypeEnum;
(function (tokenTypeEnum) {
    tokenTypeEnum[tokenTypeEnum["Access"] = 0] = "Access";
    tokenTypeEnum[tokenTypeEnum["Refresh"] = 1] = "Refresh";
})(tokenTypeEnum || (exports.tokenTypeEnum = tokenTypeEnum = {}));
var LogoutEnum;
(function (LogoutEnum) {
    LogoutEnum[LogoutEnum["All"] = 0] = "All";
    LogoutEnum[LogoutEnum["only"] = 1] = "only";
})(LogoutEnum || (exports.LogoutEnum = LogoutEnum = {}));
