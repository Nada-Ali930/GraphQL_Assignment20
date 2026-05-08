
import nodemailer from "nodemailer";
import Mail from "nodemailer/lib/mailer";
import { APPLICATION_NAME, EMAIL_APP, EMAIL_APP_PASS } from "../../../config/config";
import { BadRequestException } from "../../exceptions";


export const sendEmail = async({
    to,
    cc,
    bcc,
    subject,
    html,
    attachments=[]
}:Mail.Options):Promise<void>=>{
    
  if(!to && !cc && !bcc){
    throw new BadRequestException("Invalid Recipent")
  }
  if(!(html as string)?.length && !attachments?.length){
    throw new BadRequestException("Invalid mail content")
  }

// Create a transporter using Ethereal test credentials.
// For production, replace with your actual SMTP server details.
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: EMAIL_APP,
    pass: EMAIL_APP_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});


  const info = await transporter.sendMail({
    to,
    cc,
    bcc,
    subject,
    attachments,
    html,
    from: `"${APPLICATION_NAME} 💖" <${EMAIL_APP}>`
  });

  console.log("Message sent:", info.messageId);

}



// const transporter = nodemailer.createTransport({ service:"gmail", auth: { user: EMAIL_APP, pass: EMAIL_APP_PASS }, });