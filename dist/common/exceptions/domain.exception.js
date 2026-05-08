"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ForbiddenException = exports.UnAutherizedException = exports.NotFoundException = exports.ConflictException = exports.BadRequestException = exports.MapGraphQLError = void 0;
const graphql_1 = require("graphql");
const application_exception_1 = require("./application.exception");
const MapGraphQLError = (error) => {
    throw new graphql_1.GraphQLError(error.message || "internal server Error", {
        extensions: {
            statusCode: error.statusCode || 500,
            cause: error.cause
        }
    });
};
exports.MapGraphQLError = MapGraphQLError;
class BadRequestException extends application_exception_1.ApplicationException {
    constructor(message = "BadRequest", cause) {
        super(message, 400, cause);
    }
}
exports.BadRequestException = BadRequestException;
class ConflictException extends application_exception_1.ApplicationException {
    constructor(message = "Conflict", cause) {
        super(message, 409, cause);
    }
}
exports.ConflictException = ConflictException;
class NotFoundException extends application_exception_1.ApplicationException {
    constructor(message = "NotFound", cause) {
        super(message, 404, cause);
    }
}
exports.NotFoundException = NotFoundException;
class UnAutherizedException extends application_exception_1.ApplicationException {
    constructor(message = "UnAutherized", cause) {
        super(message, 401, cause);
    }
}
exports.UnAutherizedException = UnAutherizedException;
class ForbiddenException extends application_exception_1.ApplicationException {
    constructor(message = "Forbidden", cause) {
        super(message, 403, cause);
    }
}
exports.ForbiddenException = ForbiddenException;
