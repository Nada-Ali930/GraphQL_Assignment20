import { GraphQLEnumType , GraphQLID , GraphQLInt , GraphQLList , GraphQLNonNull , GraphQLObjectType , GraphQLString} from "graphql";
import { OneUserType } from "../../user/gql/users.types.gql";
import { AvailabilityEnum } from "../../../common/enums";

export const AvailabilityGQLEnumTypes = new GraphQLEnumType({
  name: "AvailabilityEnum",
  values: {
    Public: { value: AvailabilityEnum.Public },
    Only_Me: { value: AvailabilityEnum.Only_Me },
    Friends: { value: AvailabilityEnum.Public },
  },
});
export const onePostType = new GraphQLObjectType({
  name: "OnePostType",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLID) },
    folderId: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },

    likes: { type: new GraphQLList(OneUserType) },
    tags: { type: new GraphQLList(OneUserType) },

    availability: { type: AvailabilityGQLEnumTypes },

    createdBy: { type: new GraphQLNonNull(OneUserType) },
    updatedBy: { type: OneUserType },

    createdAt: { type: new GraphQLNonNull( GraphQLString ) },
    deletedAt: { type: GraphQLString },
    restoredAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  },
});
export const postList = new GraphQLObjectType({
  name: "PostListResponse",
  fields: {
    message: { type: new GraphQLNonNull(GraphQLString) },
    data: {
      type: new GraphQLObjectType({
        name: "PostPaginationResponse",
        fields: {
          docs: { type: new GraphQLList(onePostType) },
          currentPage: { type: GraphQLInt },
          pages: { type: GraphQLInt },
          size: { type: GraphQLInt },
        },
      }), // data => paginate
    },
  }
});

export const reactOnPost = new GraphQLObjectType({
  name: "ReactOnPostResponse",
  fields: {
    message: { type: new GraphQLNonNull(GraphQLString) },
    data:{type:onePostType}
  }
});
