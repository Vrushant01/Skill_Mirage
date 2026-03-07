const { sendEmail } = require("./email");

const sendOTP = async (toEmail, otp) => {
  await sendEmail({
    to: toEmail,
    subject: "Skills Mirage Password Reset OTP",
    text: `Your OTP for resetting your password is: ${otp}\n\nThis OTP will expire in 5 minutes.`,
  });
};

module.exports = sendOTP;

