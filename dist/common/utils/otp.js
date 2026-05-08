"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRondomOtp = void 0;
const createRondomOtp = () => {
    return Math.floor(Math.random() * 900000 + 100000);
};
exports.createRondomOtp = createRondomOtp;
