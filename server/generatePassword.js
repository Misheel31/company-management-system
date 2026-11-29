import bcrypt from "bcryptjs";

const newPassword = "aagya@123";

const hashedPassword = await bcrypt.hash(newPassword, 10);

console.log("New password hash:");
console.log(hashedPassword);
