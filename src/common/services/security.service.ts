import { generateEncryption, generateDecryption } from './../utils/security/encryption.security';
import { compareHash } from './../utils/security/hash.security';
import { generateHash } from "../utils/security";

export class securityService {
    constructor(){

    }
    generateHash = generateHash
    compareHash = compareHash

    generateEncryption = generateEncryption
    generateDecryption = generateDecryption
}