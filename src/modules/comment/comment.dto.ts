import {z} from 'zod'
import { createComment, replayOnComment } from './comment.validation'

export type createCommentBodyDto = z.infer<typeof createComment.body>
export type createCommentParamsDto = z.infer<typeof createComment.params>
export type createReplayOnCommentParamsDto = z.infer<typeof replayOnComment.params>
