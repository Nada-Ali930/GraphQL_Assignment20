import {z} from 'zod'
import { createPost, reactOnPostGQL, reactPost, updatePost } from './post.validation'

export type createPostBodyDto = z.infer<typeof createPost.body>
export type reactPostQueryDto = z.infer<typeof reactPost.query>
export type reactPostParamsDto = z.infer<typeof reactPost.params>

export type updatePostBodyDto = z.infer<typeof updatePost.body>
export type updatePostParamsDto = z.infer<typeof updatePost.params>
export type reactOnPostArgsDto = z.infer<typeof reactOnPostGQL>