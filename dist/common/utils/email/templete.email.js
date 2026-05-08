"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailTemplete = void 0;
const emailTemplete = ({ code, title }) => {
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<style>

body{
  margin:0;
  padding:0;
  background:#e6f3f4;
  font-family: Arial, Helvetica, sans-serif;
}

.wrapper{
  width:100%;
  table-layout:fixed;
  background:#e6f3f4;
  padding:30px 10px;
}

.container{
  max-width:600px;
  background:#ffffff;
  margin:auto;
  border-radius:10px;
  overflow:hidden;
  box-shadow:0 5px 20px rgba(0,0,0,0.1);
}

.header{
  padding:20px 30px;
}

.logo{
  width:90px;
}

.view-link{
  text-decoration:none;
  color:#630E2B;
  font-size:13px;
}

.top-bar{
  background:#630E2B;
  text-align:center;
  padding:30px 0;
}

.top-bar img{
  width:55px;
}

.content{
  padding:40px 30px;
  text-align:center;
}

.title{
  color:#630E2B;
  font-size:28px;
  margin-bottom:10px;
}

.message{
  color:#555;
  font-size:15px;
  line-height:1.6;
}

.code{
  display:inline-block;
  margin-top:25px;
  padding:15px 35px;
  background:#630E2B;
  color:#ffffff;
  font-size:22px;
  letter-spacing:4px;
  border-radius:6px;
  font-weight:bold;
}

.note{
  margin-top:25px;
  font-size:13px;
  color:#888;
}

.footer{
  background:#f7f7f7;
  text-align:center;
  padding:25px;
}

.social img{
  width:38px;
  margin:0 5px;
}

.footer-text{
  font-size:12px;
  color:#777;
  margin-top:10px;
}

@media screen and (max-width:600px){

  .content{
    padding:30px 20px;
  }

  .title{
    font-size:22px;
  }

  .code{
    font-size:18px;
    padding:12px 25px;
  }

}

</style>
</head>

<body>

<table class="wrapper" cellpadding="0" cellspacing="0">
<tr>
<td>

<table class="container" cellpadding="0" cellspacing="0">

<tr>
<td class="header">
<table width="100%">
<tr>

<td>
<img class="logo" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png">
</td>

<td style="text-align:right">
<a class="view-link" href="http://localhost:4200/#/">View in browser</a>
</td>

</tr>
</table>
</td>
</tr>

<tr>
<td class="top-bar">
<img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703716/Screenshot_1100_yne3vo.png">
</td>
</tr>

<tr>
<td class="content">

<h1 class="title">${title}</h1>

<p class="message">
Your verification code is below.  
Please use this code to continue the verification process.
</p>

<div class="code">
${code}
</div>

<p class="note">
If you didn’t request this code, you can safely ignore this email.
</p>

</td>
</tr>

<tr>
<td class="footer">

<h3 style="margin-bottom:10px;color:#630E2B;">Stay in touch</h3>

<div class="social">
<img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png">
<img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png">
<img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png">
</div>

<p class="footer-text">
© 2026 Your Company — All rights reserved
</p>

</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>`;
};
exports.emailTemplete = emailTemplete;
