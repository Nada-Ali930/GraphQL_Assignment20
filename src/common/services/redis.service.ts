import { EmailEnum } from "./../enums/email.enum";
import { createClient, RedisClientType } from "redis";
import { REDIS_URI } from "../../config/config";
import { Types } from "mongoose";

type RediskeyType = { email: string; subject?: EmailEnum };

export class RedisService {
  private readonly client: RedisClientType;
  constructor() {
    this.client = createClient({ url: REDIS_URI });
    this.handleEvents();
  }

  private handleEvents() {
    this.client.on("error", (error) => {console.log(`Redis Error 🤦‍♂️ ${error}`);});
    this.client.on("ready", () => {console.log(`Redis  is Ready 💖`);});
  }

  public async connect() {
    await this.client.connect();
    console.log(`Redis is connected 😍`);
  }

  //////////

  otpKey = ({ email, subject = EmailEnum.confirmEmail }: RediskeyType):string => {
    return `OTP::User::${email}::${subject}`;
  }

  maxAttempsOtpKey = ({ email,subject = EmailEnum.confirmEmail}: RediskeyType):string => {
    return `${this.otpKey({ email, subject })}::MaxTrial`;
  }

  blockOtpKey = ({ email, subject = EmailEnum.confirmEmail }: RediskeyType):string => {
    return `${this.otpKey({ email, subject })}::Block`;
  }

  baseRevokeTokenKey = (userId: Types.ObjectId | string):string => {
    return `RevokeToken::${userId.toString()}`;
  }

  revokeTokenKey = ({ userId,jti}: {userId: Types.ObjectId | string,jti:string}) => {
    return `${this.baseRevokeTokenKey(userId)}::${jti}`;
  }

  set = async ({
    key,
    value,
    ttl,
  }: {
    key: string,
    value: any,
    ttl?: number | undefined
  }):Promise<string | null> => {
    try {
      let data = typeof value === "string" ? value : JSON.stringify(value);
      return ttl ? await this.client.set(key, data, { EX: ttl }) : await this.client.set(key, data);
    } catch (error) {
      console.log(`fail in redis set operation 🤦‍♂️ ${error}`);
      return null;
    }
  }

  update = async ({ 
    key,
    value,
    ttl 
  } : {
    key: string,
    value: string | object,
    ttl?: number | undefined
  }):Promise<string | null |number> => {
    try {
      if (!(await this.client.exists(key))) {
        return 0;
      }
      return await this.set({ key, value, ttl });
    } catch (error) {
      console.log(`fail in redis update operation 🤦‍♂️ ${error}`);
      return 0;
    }
  };

  get = async (key:string):Promise<any> => {
    try {
      try {
        return JSON.parse(await this.client.get(key) as string);
      } catch (error) {
        return await this.client.get(key); // return string
      }
    } catch (error) {
      console.log(`fail in redis get operation 🤦‍♂️ ${error}`);
      return
    }
  };

  ttl = async (key:string):Promise<number> => {
    try {
      return await this.client.ttl(key);
    } catch (error) {
      console.log(`fail in redis ttl operation 🤦‍♂️ ${error}`);
      return -2
    }
  };

  exists = async (key:string):Promise<number> => {
    try {
      return await this.client.exists(key);
    } catch (error) {
      console.log(`fail in redis exists operation 🤦‍♂️ ${error}`);
      return -2
    }
  };
  incr = async (key:string):Promise<number> => {
    //key+1
    try {
      return await this.client.incr(key);
    } catch (error) {
      console.log(`fail in redis incr operation 🤦‍♂️ ${error}`);
      return -2
    }
  };

  expire = async ({ key, ttl } : { key:string, ttl:number }):Promise<number> => {
    try {
      return await this.client.expire(key,ttl);
    } catch (error) {
      console.log(`fail in redis add-expire operation 🤦‍♂️ ${error}`);
      return 0
    }
  };

  mGet = async (keys : string[]):Promise<string[] | null | number> => {
    try {
      if (!keys.length) return 0;
      return await this.client.mGet(keys) as string[];
    } catch (error) {
      console.log(`fail in redis mGet operation 🤦‍♂️ ${error}`);
      return []
    }
  };

  keys = async (prefix:string):Promise<string[]> => {
    //keys user* start with user
    try {
      return await this.client.keys(`${prefix}*`);
    } catch (error) {
      console.log(`fail in redis keys operation 🤦‍♂️ ${error}`);
      return []
    }
  };

  deletekey = async (key:string|string[]):Promise<number> => {
    try {
      if (!key.length) return 0;
      return await this.client.del(key);
    } catch (error) {
      console.log(`fail in redis del operation 🤦‍♂️ ${error}`);
      return 0
    }
  };


FCM_key(userId:Types.ObjectId|string) {
    return `user:FCM:${userId.toString()}`;
}
 async  addFCM(userId:Types.ObjectId|string, FCMToken:string) {
    return await this.client.sAdd(this.FCM_key(userId), FCMToken);
}

 async  removeFCM(userId:Types.ObjectId|string, FCMToken:string) {
    return await this.client.sRem(this.FCM_key(userId), FCMToken);
}

 async  getFCMs(userId:Types.ObjectId|string) {
    return await this.client.sMembers(this.FCM_key(userId));
}

 async  hasFCMs(userId:Types.ObjectId|string) {
    return await this.client.sCard(this.FCM_key(userId));
}

 async  removeFCMUser(userId:Types.ObjectId|string) {
    return await this.client.del(this.FCM_key(userId));
}
}


export const redisService = new RedisService(); //single tone pattern (one instance)
