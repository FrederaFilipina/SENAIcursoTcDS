import bcrypt from "bcryptjs";

const hash = await bcrypt.hash("Helpdesk@123", 10);
console.log(hash);