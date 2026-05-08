export class ApplicationException extends Error{
    constructor( message:string,public statusCode:number, cause?:unknown){
        super(message,{cause})
        this.name = this.constructor.name
        Error.captureStackTrace(this,this.constructor)
    }
}







// export class ApplicationException extends Error{
//     constructor(message:string,public statusCode:number,cause?:unknown){//options?:ErrorOptions  super(message,options)
//         super(message,{cause})
//         // console.log(this.constructor); 
//         // console.log(this.name);
//         this.name = this.constructor.name
//         Error.captureStackTrace(this,this.constructor)
//     }
// }



// class A {
//     constructor(public name?:string){}
// }
// class B extends A{
//     constructor(override name:string){
//         super()
//     }
// }

// const b = new B("mai")
// console.log(b);