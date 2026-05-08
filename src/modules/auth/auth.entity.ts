export interface LoginResponse { access_token: string , refresh_token: string }
export interface SignupResponse extends LoginResponse{
    username:string;
    confirmPassword:string;
    _id:string
}