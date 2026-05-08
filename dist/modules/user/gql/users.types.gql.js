"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.profile = exports.OneUserType = exports.RoleGQLEnumType = exports.ProviderEnumGQLEnumType = exports.GenderGQLEnumType = void 0;
const user_enum_1 = require("./../../../common/enums/user.enum");
const graphql_1 = require("graphql");
const enums_1 = require("../../../common/enums");
exports.GenderGQLEnumType = new graphql_1.GraphQLEnumType({
    name: "GenderGQLEnumType",
    values: {
        Male: { value: enums_1.GenderEnum.Male },
        Female: { value: enums_1.GenderEnum.Female }
    }
});
exports.ProviderEnumGQLEnumType = new graphql_1.GraphQLEnumType({
    name: "ProviderEnumGQLEnumType",
    values: {
        Google: { value: user_enum_1.ProviderEnum.Google },
        System: { value: user_enum_1.ProviderEnum.System }
    }
});
exports.RoleGQLEnumType = new graphql_1.GraphQLEnumType({
    name: "RoleGQLEnumType",
    values: {
        Admin: { value: user_enum_1.RoleEnum.Admin },
        User: { value: user_enum_1.RoleEnum.User }
    }
});
exports.OneUserType = new graphql_1.GraphQLObjectType({
    name: "OneUserType",
    fields: () => ({
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        firstName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        lastName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        username: {
            type: graphql_1.GraphQLString,
            resolve: (parent) => {
                console.log(parent);
                return parent.gender === enums_1.GenderEnum.Male ? `Mr:${parent.username}` : `Mis:${parent.username}`;
            }
        },
        email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        password: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        phone: { type: graphql_1.GraphQLString },
        profilePicture: { type: graphql_1.GraphQLString },
        profileCoverPictures: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        changeCredentialTime: { type: graphql_1.GraphQLString },
        DOB: { type: graphql_1.GraphQLString },
        confirmEmail: { type: graphql_1.GraphQLString },
        createdAt: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        updatedAt: { type: graphql_1.GraphQLString },
        deletedAt: { type: graphql_1.GraphQLString },
        restoredAt: { type: graphql_1.GraphQLString },
        slug: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        gender: { type: exports.GenderGQLEnumType },
        role: { type: exports.RoleGQLEnumType },
        provider: { type: exports.ProviderEnumGQLEnumType },
        friends: { type: new graphql_1.GraphQLList(exports.OneUserType) }
    }),
});
exports.profile = new graphql_1.GraphQLNonNull(new graphql_1.GraphQLObjectType({
    name: "ProfileResponse",
    description: "",
    fields: {
        message: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        data: {
            type: exports.OneUserType
        },
    },
}));
