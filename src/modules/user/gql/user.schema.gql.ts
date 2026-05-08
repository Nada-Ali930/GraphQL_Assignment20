import { UserResolver, userResolver } from './user.resolver';
import { GraphQLString } from "graphql";
import * as userGQLTypes from "./users.types.gql"
import * as userGQLArgs from "./user.args.gql"
export class UserGQLSchema {
  private userResolver: UserResolver
  constructor() {
    this.userResolver = userResolver
  }

  registerQuery() {
    return {
      profile: {
        type: userGQLTypes.profile,
        args:userGQLArgs.profile,
        description: "test profile point",
        resolve: this.userResolver.profile ,
      },
    };
  }

  registerMutation() {
    return {
      like: {
        type: GraphQLString,
        description: "test welcome point",
        resolve: () => {
          return `Hi`;
        },
      },
    };
  }

}

export const userGQLSchema = new UserGQLSchema()