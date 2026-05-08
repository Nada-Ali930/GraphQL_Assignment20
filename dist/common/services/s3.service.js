"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Service = exports.S3Service = void 0;
const config_1 = require("./../../config/config");
const multer_enum_1 = require("./../enums/multer.enum");
const client_s3_1 = require("@aws-sdk/client-s3");
const config_2 = require("../../config/config");
const node_crypto_1 = require("node:crypto");
const exceptions_1 = require("../exceptions");
const node_fs_1 = require("node:fs");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class S3Service {
    client;
    constructor() {
        this.client = new client_s3_1.S3Client({
            region: config_2.AWS_REGION,
            credentials: {
                accessKeyId: config_2.AWS_ACCESS_KEY_ID,
                secretAccessKey: config_2.AWS_SECRET_ACCESS_KEY_ID
            }
        });
    }
    async uploadAsset({ storageApproach = multer_enum_1.StorageApproachEnum.Memory, Bucket = config_2.AWS_BUCKET_NAME, path = "general", file, ACL = client_s3_1.ObjectCannedACL.private, ContentType }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: `${config_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}__${file.originalname}`,
            ACL,
            Body: storageApproach === multer_enum_1.StorageApproachEnum.Memory ? file.buffer : (0, node_fs_1.createReadStream)(file.path),
            ContentType: file.mimetype || ContentType
        });
        if (!command.input?.Key) {
            throw new exceptions_1.BadRequestException("Fail to Upload this asset");
        }
        await this.client.send(command);
        return command.input?.Key;
    }
    async uploadLargeAsset({ storageApproach = multer_enum_1.StorageApproachEnum.Disk, Bucket = config_2.AWS_BUCKET_NAME, path = "general", file, ACL = client_s3_1.ObjectCannedACL.private, ContentType, partSize = 5 }) {
        const uploadFile = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket,
                Key: `${config_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}__${file.originalname}`,
                ACL,
                Body: storageApproach === multer_enum_1.StorageApproachEnum.Memory ? file.buffer : (0, node_fs_1.createReadStream)(file.path),
                ContentType: file.mimetype || ContentType
            },
            partSize: partSize * 1024 * 1024
        });
        uploadFile.on("httpUploadProgress", (progress) => {
            console.log(progress);
            console.log(`File Upload is ${progress.loaded / progress.total * 100}`);
        });
        return await uploadFile.done();
    }
    async uploadAssets({ storageApproach = multer_enum_1.StorageApproachEnum.Memory, uploadApproach = multer_enum_1.UploadApproachEnum.Small, Bucket = config_2.AWS_BUCKET_NAME, path = "general", files, ACL = client_s3_1.ObjectCannedACL.private, ContentType }) {
        let urls = [];
        if (uploadApproach === multer_enum_1.UploadApproachEnum.Large) {
            const data = await Promise.all(files.map((file) => {
                return this.uploadLargeAsset({
                    storageApproach,
                    Bucket,
                    path,
                    file,
                    ACL,
                    ContentType
                });
            }));
            urls = data.map(ele => ele.Key);
        }
        else {
            urls = await Promise.all(files.map((file) => {
                return this.uploadAsset({
                    storageApproach,
                    Bucket,
                    path,
                    file,
                    ACL,
                    ContentType
                });
            }));
        }
        return urls;
    }
    async createPresignedUploadLink({ Bucket = config_2.AWS_BUCKET_NAME, path = "general", expiresIn = config_1.AWS_EXPIRES_IN, ContentType, Originalname }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: `${config_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}__${Originalname}`,
            ContentType
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn });
        if (!command.input?.Key) {
            throw new exceptions_1.BadRequestException("Fail to Upload this asset");
        }
        return { url, Key: command.input.Key };
    }
    async createPresignedFetchLink({ Bucket = config_2.AWS_BUCKET_NAME, Key, expiresIn = config_1.AWS_EXPIRES_IN, fileName, download }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
            ResponseContentDisposition: download === "true" ? `attachment;filename="${fileName || Key.split("/").pop()}"` : undefined
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn });
        return url;
    }
    async getAsset({ Bucket = config_2.AWS_BUCKET_NAME, Key }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key
        });
        return await this.client.send(command);
    }
    async deleteAsset({ Bucket = config_2.AWS_BUCKET_NAME, Key }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key
        });
        return await this.client.send(command);
    }
    async deleteAssets({ Bucket = config_2.AWS_BUCKET_NAME, Keys }) {
        const command = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys,
                Quiet: false
            }
        });
        return await this.client.send(command);
    }
    async listFolderDir({ Bucket = config_2.AWS_BUCKET_NAME, prefix }) {
        const command = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix: `${config_1.APPLICATION_NAME}/${prefix}`
        });
        return await this.client.send(command);
    }
    async deleteFolderByPrefix({ Bucket = config_2.AWS_BUCKET_NAME, prefix }) {
        const result = await this.listFolderDir({ Bucket, prefix });
        const Keys = result.Contents?.map(ele => { return { Key: ele.Key }; });
        return await this.deleteAssets({ Bucket, Keys });
    }
}
exports.S3Service = S3Service;
exports.s3Service = new S3Service();
