"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactOnPost = exports.postList = exports.onePostType = exports.AvailabilityGQLEnumTypes = void 0;
const graphql_1 = require("graphql");
const users_types_gql_1 = require("../../user/gql/users.types.gql");
const enums_1 = require("../../../common/enums");
exports.AvailabilityGQLEnumTypes = new graphql_1.GraphQLEnumType({
    name: "AvailabilityEnum",
    values: {
        Public: { value: enums_1.AvailabilityEnum.Public },
        Only_Me: { value: enums_1.AvailabilityEnum.Only_Me },
        Friends: { value: enums_1.AvailabilityEnum.Public },
    },
});
exports.onePostType = new graphql_1.GraphQLObjectType({
    name: "OnePostType",
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        folderId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        content: { type: graphql_1.GraphQLString },
        attachments: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        likes: { type: new graphql_1.GraphQLList(users_types_gql_1.OneUserType) },
        tags: { type: new graphql_1.GraphQLList(users_types_gql_1.OneUserType) },
        availability: { type: exports.AvailabilityGQLEnumTypes },
        createdBy: { type: new graphql_1.GraphQLNonNull(users_types_gql_1.OneUserType) },
        updatedBy: { type: users_types_gql_1.OneUserType },
        createdAt: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        deletedAt: { type: graphql_1.GraphQLString },
        restoredAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
    },
});
exports.postList = new graphql_1.GraphQLObjectType({
    name: "PostListResponse",
    fields: {
        message: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        data: {
            type: new graphql_1.GraphQLObjectType({
                name: "PostPaginationResponse",
                fields: {
                    docs: { type: new graphql_1.GraphQLList(exports.onePostType) },
                    currentPage: { type: graphql_1.GraphQLInt },
                    pages: { type: graphql_1.GraphQLInt },
                    size: { type: graphql_1.GraphQLInt },
                },
            }),
        },
    }
});
exports.reactOnPost = new graphql_1.GraphQLObjectType({
    name: "ReactOnPostResponse",
    fields: {
        message: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        data: { type: exports.onePostType }
    }
});
