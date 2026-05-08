"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAvailability = void 0;
const enums_1 = require("../enums");
const getAvailability = (user) => {
    return [
        { availability: enums_1.AvailabilityEnum.Public },
        { availability: enums_1.AvailabilityEnum.Only_Me, createdBy: user._id },
        { availability: enums_1.AvailabilityEnum.Friends, createdBy: { $in: [user._id, ...user.friends || []] } },
        { tags: { $in: [user._id] } }
    ];
};
exports.getAvailability = getAvailability;
