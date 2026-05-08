import { CommentModel } from './../model/comment.model';
import { IComment} from "../../common/interfaces";
import { DatabaseRepository } from "./base.repository";

export class CommentRepository extends DatabaseRepository<IComment>{
    constructor(){
        super(CommentModel)
    }
}