"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileFilter = exports.fileFieldValidation = void 0;
const exceptions_1 = require("../../exceptions");
exports.fileFieldValidation = {
    image: ["image/jpeg", "image/jpg", "image/png"],
    video: ["video/mp4"]
};
const fileFilter = (validation) => {
    return function (req, file, callback) {
        if (!validation.includes(file.mimetype)) {
            return callback(new exceptions_1.BadRequestException("Invalid file format"));
        }
        return callback(null, true);
    };
};
exports.fileFilter = fileFilter;
