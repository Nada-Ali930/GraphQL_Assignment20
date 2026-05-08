"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadApproachEnum = exports.StorageApproachEnum = void 0;
var StorageApproachEnum;
(function (StorageApproachEnum) {
    StorageApproachEnum[StorageApproachEnum["Memory"] = 0] = "Memory";
    StorageApproachEnum[StorageApproachEnum["Disk"] = 1] = "Disk";
})(StorageApproachEnum || (exports.StorageApproachEnum = StorageApproachEnum = {}));
var UploadApproachEnum;
(function (UploadApproachEnum) {
    UploadApproachEnum[UploadApproachEnum["Small"] = 0] = "Small";
    UploadApproachEnum[UploadApproachEnum["Large"] = 1] = "Large";
})(UploadApproachEnum || (exports.UploadApproachEnum = UploadApproachEnum = {}));
